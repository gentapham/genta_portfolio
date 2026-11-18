'use server';

import { updateTag } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuthConfig, hashPassword, isValidSegment, verifyPassword, writeAccount } from './account';
import {
  adminBase,
  checkCredentials,
  clearFailures,
  configProblem,
  createSession,
  destroySession,
  isThrottled,
  recordFailure,
  requireAdmin,
} from './auth';
import { CONTENT_TAG } from './content';
import { createItem, deleteItem, moveItem, readItem, readSingle, updateItem, writeSingle } from './db';
import { UploadError, removeImage, saveImage } from './media';
import { findSection, type Field, type Section } from './model';
import { clearStats } from './stats';

export interface FormState {
  ok: boolean;
  message: string;
}

// ---------- auth ----------
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'local';

  if (isThrottled(ip)) {
    return { ok: false, message: 'Đã có quá nhiều lần đăng nhập sai. Vui lòng thử lại sau 10 phút.' };
  }
  const config = await getAuthConfig();
  const problem = configProblem(config);
  if (problem) return { ok: false, message: problem };

  if (!checkCredentials(config, String(formData.get('username') ?? ''), String(formData.get('password') ?? ''))) {
    recordFailure(ip);
    // slow down guessing; jitter hides any timing difference
    await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));
    return { ok: false, message: 'ID hoặc mật khẩu không đúng.' };
  }
  clearFailures(ip);
  await createSession(config);
  redirect(await adminBase());
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect(`${await adminBase()}/login`);
}

// ---------- form parsing ----------
const SAFE_LINK = /^(https?:\/\/|mailto:|tel:)/i;

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? '').trim();
}

async function parseFields(
  section: Section,
  formData: FormData,
  existing: Record<string, unknown>,
): Promise<{ data: Record<string, unknown>; replacedImages: string[] }> {
  const data: Record<string, unknown> = {};
  const replacedImages: string[] = [];

  for (const field of section.fields) {
    data[field.name] = await parseField(field, formData, existing, replacedImages);
  }
  return { data, replacedImages };
}

async function parseField(
  field: Field,
  formData: FormData,
  existing: Record<string, unknown>,
  replacedImages: string[],
): Promise<unknown> {
  if (field.type === 'image') {
    const file = formData.get(`${field.name}__file`);
    const current = typeof existing[field.name] === 'string' ? (existing[field.name] as string) : '';
    if (file instanceof File && file.size > 0 && field.image) {
      const url = await saveImage(file, field.image);
      if (current && current !== url) replacedImages.push(current);
      return url;
    }
    return current;
  }

  if (field.type === 'bool') return formData.get(field.name) === 'on';

  if (field.type === 'number') {
    const n = Number(text(formData, field.name));
    return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 0;
  }

  if (field.type === 'select') {
    const value = text(formData, field.name);
    const allowed = field.options?.map((option) => option.value) ?? [];
    return allowed.includes(value) ? value : (allowed[0] ?? '');
  }

  if (field.localized) {
    const vi = text(formData, `${field.name}.vi`);
    const en = text(formData, `${field.name}.en`);
    if (field.required && !vi) throw new ValidationError(`Vui lòng nhập "${field.label}" (tiếng Việt).`);
    return { vi, en };
  }

  const value = text(formData, field.name);
  if (field.required && !value) throw new ValidationError(`Vui lòng nhập "${field.label}".`);
  if (field.date) return value ? parseVnDate(value, field.label) : '';
  // never store javascript: or other executable schemes in link fields
  if ((field.name === 'url' || field.name === 'href') && value && !SAFE_LINK.test(value)) {
    throw new ValidationError(`"${field.label}" phải bắt đầu bằng https://, http://, mailto: hoặc tel:`);
  }
  if (field.name === 'siteUrl' && value && !/^https?:\/\/[^/]+$/i.test(value.replace(/\/+$/, ''))) {
    throw new ValidationError('Địa chỉ website phải có dạng https://ten-mien.com');
  }
  if (field.name === 'siteUrl') return value.replace(/\/+$/, '');
  return value;
}

class ValidationError extends Error {}

/** "20/10/1998" (also accepts - or . as separators) -> "1998-10-20"; rejects dates that do not exist. */
function parseVnDate(input: string, label: string): string {
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(input);
  const fail = () => new ValidationError(`"${label}" phải có dạng ngày/tháng/năm, ví dụ 20/10/1998.`);
  if (!match) throw fail();
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!real || year < 1900 || date.getTime() > Date.now()) throw fail();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function failure(error: unknown): FormState {
  if (error instanceof ValidationError || error instanceof UploadError) {
    return { ok: false, message: error.message };
  }
  console.error('[admin] save failed:', error);
  return { ok: false, message: 'Không lưu được. Kiểm tra lại kết nối database rồi thử lại.' };
}

// ---------- singletons ----------
export async function saveSingle(sectionId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const section = findSection(sectionId);
  if (!section || section.kind !== 'single') return { ok: false, message: 'Mục không tồn tại.' };

  try {
    const existing = (await readSingle<Record<string, unknown>>(section.id)) as Record<string, unknown>;
    const { data, replacedImages } = await parseFields(section, formData, existing);
    await writeSingle(section.id, { ...existing, ...data });
    await Promise.all(replacedImages.map(removeImage));
  } catch (error) {
    return failure(error);
  }
  updateTag(CONTENT_TAG);
  return { ok: true, message: 'Đã lưu. Trang chính đã được cập nhật.' };
}

// ---------- lists ----------
export async function saveItem(
  sectionId: string,
  itemId: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const section = findSection(sectionId);
  if (!section || section.kind !== 'list') return { ok: false, message: 'Mục không tồn tại.' };

  try {
    const existing = itemId ? ((await readItem<Record<string, unknown>>(section.id, itemId)) ?? {}) : {};
    const { data, replacedImages } = await parseFields(section, formData, existing);
    if (itemId) await updateItem(section.id, itemId, data);
    else await createItem(section.id, data);
    await Promise.all(replacedImages.map(removeImage));
  } catch (error) {
    return failure(error);
  }
  updateTag(CONTENT_TAG);
  redirect(`${await adminBase()}/${section.id}?saved=1`);
}

export async function removeItem(sectionId: string, itemId: number): Promise<void> {
  await requireAdmin();
  const section = findSection(sectionId);
  if (!section || section.kind !== 'list') return;
  await deleteItem(section.id, itemId);
  updateTag(CONTENT_TAG);
  redirect(`${await adminBase()}/${section.id}?deleted=1`);
}

export async function reorderItem(sectionId: string, itemId: number, direction: 'up' | 'down'): Promise<void> {
  await requireAdmin();
  const section = findSection(sectionId);
  if (!section || section.kind !== 'list') return;
  await moveItem(section.id, itemId, direction);
  updateTag(CONTENT_TAG);
  redirect(`${await adminBase()}/${section.id}`);
}

// ---------- account: login ID, password, admin URL ----------
export async function saveAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const config = await getAuthConfig();

  const currentPassword = String(formData.get('currentPassword') ?? '');
  if (!verifyPassword(config, currentPassword)) {
    await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));
    return { ok: false, message: 'Mật khẩu hiện tại không đúng.' };
  }

  const username = text(formData, 'username');
  if (!/^[A-Za-z0-9._-]{3,32}$/.test(username)) {
    return { ok: false, message: 'ID gồm 3 đến 32 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.' };
  }

  const segment = text(formData, 'segment').toLowerCase();
  if (!isValidSegment(segment)) {
    return {
      ok: false,
      message: 'Đường dẫn admin gồm 6 đến 40 ký tự: chữ thường không dấu, số và dấu gạch ngang, và không trùng với đường dẫn có sẵn của trang (en, media, login...).',
    };
  }

  // passwords are not trimmed: spaces may be part of them
  const newPassword = String(formData.get('newPassword') ?? '');
  if (newPassword) {
    if (newPassword.length < 10 || newPassword.length > 256) return { ok: false, message: 'Mật khẩu mới phải dài từ 10 ký tự trở lên.' };
    if (newPassword !== String(formData.get('confirmPassword') ?? '')) return { ok: false, message: 'Hai lần nhập mật khẩu mới không khớp.' };
  }

  // keeping the password still stores it hashed, so it no longer depends on .env.local
  const passwordHash = newPassword ? hashPassword(newPassword) : (config.passwordHash ?? hashPassword(currentPassword));
  try {
    await writeAccount({ username, passwordHash, segment });
  } catch (error) {
    console.error('[admin] account save failed:', error);
    return { ok: false, message: 'Không lưu được. Kiểm tra lại kết nối database rồi thử lại.' };
  }

  // the signing key changed with the account, so issue a fresh session for this browser;
  // every other session is now invalid
  await createSession({ ...config, username, passwordHash, segment });
  redirect(`/${segment}/account?saved=1`);
}

// ---------- statistics ----------
export async function resetStats(): Promise<void> {
  await requireAdmin();
  await clearStats();
  redirect(`${await adminBase()}/stats?cleared=1`);
}
