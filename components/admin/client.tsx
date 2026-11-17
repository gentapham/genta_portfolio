'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/actions';
import type { Field } from '@/lib/model';

type Values = Record<string, unknown>;
type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

const INITIAL: FormState = { ok: false, message: '' };

export function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`block border-l-2 px-3 py-2 text-sm transition ${
        active ? 'border-accent bg-accent/10 font-semibold text-accent' : 'border-transparent text-muted hover:border-line hover:text-fg'
      }`}
    >
      {children}
    </Link>
  );
}

function localized(value: unknown): { vi: string; en: string } {
  const v = (value ?? {}) as Partial<Record<'vi' | 'en', unknown>>;
  return { vi: typeof v.vi === 'string' ? v.vi : '', en: typeof v.en === 'string' ? v.en : '' };
}

/** yyyy-mm-dd -> dd/mm/yyyy for display in the form. */
function isoToVn(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function TextControl({ name, type, defaultValue, required }: { name: string; type: Field['type']; defaultValue: string; required?: boolean }) {
  if (type === 'textarea') {
    return <textarea name={name} defaultValue={defaultValue} required={required} rows={4} className="field-input resize-y leading-relaxed" />;
  }
  return <input name={name} type="text" defaultValue={defaultValue} required={required} className="field-input" />;
}

function ImageControl({ field, current }: { field: Field; current: string }) {
  const [preview, setPreview] = useState<string | null>(null);

  // release the object URL when it is replaced or the form unmounts
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const shown = preview ?? current;
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden border border-line bg-surface-2 sm:w-56">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview, may be a blob: URL
          <img src={shown} alt="" className="size-full object-contain" />
        ) : (
          <span className="text-xs text-muted">Chưa có ảnh</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <input
          type="file"
          name={`${field.name}__file`}
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
          className="block w-full cursor-pointer text-sm text-muted file:mr-4 file:cursor-pointer file:border file:border-line file:bg-surface-2 file:px-4 file:py-2 file:font-display file:text-xs file:font-semibold file:tracking-wider file:text-fg file:uppercase hover:file:border-accent"
        />
        <p className="mt-2 text-xs text-muted">
          {preview ? 'Ảnh mới sẽ được áp dụng sau khi bấm Lưu.' : 'Bỏ trống nếu muốn giữ ảnh hiện tại.'}
        </p>
        {current && <p className="mt-1 truncate font-mono text-xs text-muted/70">{current}</p>}
      </div>
    </div>
  );
}

function FieldRow({ field, value }: { field: Field; value: unknown }) {
  let control: ReactNode;

  if (field.type === 'image') {
    control = <ImageControl field={field} current={typeof value === 'string' ? value : ''} />;
  } else if (field.type === 'bool') {
    control = (
      <label className="inline-flex cursor-pointer items-center gap-3">
        <input type="checkbox" name={field.name} defaultChecked={value === true} className="size-5 accent-accent" />
        <span className="text-sm">Bật</span>
      </label>
    );
  } else if (field.type === 'select') {
    control = (
      <select name={field.name} defaultValue={typeof value === 'string' ? value : field.options?.[0]?.value} className="field-input">
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'number') {
    control = (
      <input
        type="number"
        name={field.name}
        min={0}
        max={100}
        defaultValue={typeof value === 'number' ? value : 0}
        className="field-input max-w-40"
      />
    );
  } else if (field.localized) {
    const v = localized(value);
    control = (
      <div className="grid gap-3 lg:grid-cols-2">
        {(['vi', 'en'] as const).map((lang) => (
          <label key={lang} className="grid gap-1">
            <span className="font-display text-[10px] font-semibold tracking-widest text-muted/80 uppercase">
              {lang === 'vi' ? 'Tiếng Việt' : 'English'}
            </span>
            <TextControl name={`${field.name}.${lang}`} type={field.type} defaultValue={v[lang]} required={field.required && lang === 'vi'} />
          </label>
        ))}
      </div>
    );
  } else {
    const textValue = typeof value === 'string' ? value : '';
    control = field.date ? (
      <input name={field.name} type="text" inputMode="numeric" placeholder="dd/mm/yyyy" defaultValue={isoToVn(textValue)} required={field.required} className="field-input max-w-48" />
    ) : (
      <TextControl name={field.name} type={field.type} defaultValue={textValue} required={field.required} />
    );
  }

  return (
    <div className="grid gap-2 border-b border-dashed border-line py-5 last:border-0">
      <p className="field-label">
        {field.label}
        {field.required && <span className="ml-1 text-warn">*</span>}
      </p>
      {control}
      {field.help && <p className="text-xs text-muted">{field.help}</p>}
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? 'Đang lưu…' : label}
    </button>
  );
}

function Notice({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? 'status' : 'alert'}
      className={`border-l-2 px-4 py-3 text-sm ${state.ok ? 'border-ok bg-ok/10 text-ok' : 'border-warn bg-warn/10 text-warn'}`}
    >
      {state.message}
    </p>
  );
}

export function ContentForm({
  fields,
  values,
  action,
  submitLabel = 'Lưu thay đổi',
  cancelHref,
}: {
  fields: Field[];
  values: Values;
  action: Action;
  submitLabel?: string;
  cancelHref?: string;
}) {
  const [state, formAction] = useActionState(action, INITIAL);
  const noticeRef = useRef<HTMLDivElement>(null);

  // long forms: bring the result message into view after each submit
  useEffect(() => {
    if (state.message) noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [state]);

  return (
    <form action={formAction} className="hud-frame">
      <div className="hud-inner px-5 pb-6 sm:px-7">
        {fields.map((field) => (
          <FieldRow key={field.name} field={field} value={values[field.name]} />
        ))}
        <div ref={noticeRef} className="mt-2 scroll-mt-24">
          <Notice state={state} />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <SubmitButton label={submitLabel} />
          {cancelHref && (
            <Link href={cancelHref} className="btn-ghost">
              Huỷ
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}

/** Password input with a show / hide button. */
function PasswordInput({ name, autoComplete, required, autoFocus }: { name: string; autoComplete: string; required?: boolean; autoFocus?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        name={name}
        required={required}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        className="field-input pr-12"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-muted transition hover:text-accent"
      >
        <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}

function WideSubmit({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary min-h-12 w-full justify-center" disabled={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}

export function LoginForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, INITIAL);
  return (
    <form action={formAction} className="grid gap-5">
      <label className="grid gap-2">
        <span className="field-label">ID</span>
        <input type="text" name="username" required autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false} className="field-input" />
      </label>
      <div className="grid gap-2">
        <span className="field-label">Mật khẩu</span>
        <PasswordInput name="password" autoComplete="current-password" required />
      </div>
      <Notice state={state} />
      <WideSubmit label="Đăng nhập" pendingLabel="Đang kiểm tra…" />
    </form>
  );
}

export function AccountForm({ action, username, segment, siteUrl }: { action: Action; username: string; segment: string; siteUrl: string }) {
  const [state, formAction] = useActionState(action, INITIAL);
  const [slug, setSlug] = useState(segment);

  return (
    <form action={formAction} className="hud-frame">
      <div className="hud-inner px-5 pb-6 sm:px-7">
        <div className="grid gap-2 border-b border-dashed border-line py-5">
          <label htmlFor="acc-username" className="field-label">
            ID đăng nhập
          </label>
          <input id="acc-username" name="username" defaultValue={username} required autoComplete="username" autoCapitalize="none" spellCheck={false} className="field-input max-w-md" />
          <p className="text-xs text-muted">3 đến 32 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.</p>
        </div>

        <div className="grid gap-2 border-b border-dashed border-line py-5">
          <label htmlFor="acc-segment" className="field-label">
            Đường dẫn trang admin
          </label>
          <div className="flex max-w-xl items-stretch">
            <span className="flex items-center border border-r-0 border-line bg-surface-2 px-3 font-mono text-sm text-muted">{siteUrl}/</span>
            <input
              id="acc-segment"
              name="segment"
              value={slug}
              onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              required
              autoComplete="off"
              spellCheck={false}
              className="field-input min-w-0 font-mono"
            />
          </div>
          <p className="text-xs text-muted">
            6 đến 40 ký tự: chữ thường không dấu, số, dấu gạch ngang. Sau khi lưu, địa chỉ cũ sẽ báo không tìm thấy trang, nên hãy lưu lại địa chỉ mới.
          </p>
        </div>

        <div className="grid gap-4 border-b border-dashed border-line py-5">
          <p className="field-label">Đổi mật khẩu</p>
          <div className="grid max-w-xl gap-4 sm:grid-cols-2">
            <div className="grid gap-1">
              <span className="font-display text-[10px] font-semibold tracking-widest text-muted/80 uppercase">Mật khẩu mới</span>
              <PasswordInput name="newPassword" autoComplete="new-password" />
            </div>
            <div className="grid gap-1">
              <span className="font-display text-[10px] font-semibold tracking-widest text-muted/80 uppercase">Nhập lại mật khẩu mới</span>
              <PasswordInput name="confirmPassword" autoComplete="new-password" />
            </div>
          </div>
          <p className="text-xs text-muted">Ít nhất 10 ký tự. Bỏ trống cả hai ô nếu không đổi mật khẩu. Đổi mật khẩu sẽ đăng xuất mọi thiết bị khác.</p>
        </div>

        <div className="grid gap-2 py-5">
          <span className="field-label">
            Mật khẩu hiện tại<span className="ml-1 text-warn">*</span>
          </span>
          <div className="max-w-md">
            <PasswordInput name="currentPassword" autoComplete="current-password" required />
          </div>
          <p className="text-xs text-muted">Cần nhập để xác nhận mọi thay đổi ở trang này.</p>
        </div>

        <Notice state={state} />
        <div className="mt-5">
          <SubmitButton label="Lưu thay đổi" />
        </div>
      </div>
    </form>
  );
}

/** Submit button that asks for confirmation first (used for delete). */
export function ConfirmSubmit({ message, children, className }: { message: string; children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function PendingButton({ children, className, label, disabled }: { children: ReactNode; className?: string; label: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={disabled || pending} aria-label={label} title={label}>
      {children}
    </button>
  );
}
