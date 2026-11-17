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
    control = <TextControl name={field.name} type={field.type} defaultValue={typeof value === 'string' ? value : ''} required={field.required} />;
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

export function LoginForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, INITIAL);
  return (
    <form action={formAction} className="grid gap-5">
      <label className="grid gap-2">
        <span className="field-label">Mật khẩu</span>
        <input type="password" name="password" required autoFocus autoComplete="current-password" className="field-input" />
      </label>
      <Notice state={state} />
      <SubmitButton label="Đăng nhập" />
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
