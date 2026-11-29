"use client";

import { useActionState } from "react";

export type FieldConfig =
  | { kind: "text" | "email" | "tel"; name: string; label: string; required?: boolean; defaultValue?: string }
  | { kind: "textarea"; name: string; label: string; defaultValue?: string }
  | { kind: "date"; name: string; label: string; required?: boolean; defaultValue?: string }
  | {
      kind: "select";
      name: string;
      label: string;
      options: { id: string; label: string }[];
      required?: boolean;
      placeholder?: string;
      defaultValue?: string;
    }
  | { kind: "password"; name: string; label: string; required?: boolean; hint?: string };

export interface ActionState {
  error?: string;
}

interface EntityFormProps {
  action: (prevState: ActionState | undefined, formData: FormData) => Promise<ActionState | undefined>;
  fields: FieldConfig[];
  submitLabel: string;
}

const WIDE_KINDS = new Set(["textarea"]);

export function EntityForm({ action, fields, submitLabel }: EntityFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className={WIDE_KINDS.has(field.kind) ? "sm:col-span-2" : undefined}>
            <label className="block text-sm font-medium text-slate-700" htmlFor={field.name}>
              {field.label}
              {"required" in field && field.required ? <span className="text-red-500"> *</span> : null}
            </label>
            {field.kind === "textarea" ? (
              <textarea
                id={field.name}
                name={field.name}
                rows={3}
                defaultValue={field.defaultValue}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            ) : field.kind === "select" ? (
              <select
                id={field.name}
                name={field.name}
                required={field.required}
                defaultValue={field.defaultValue ?? ""}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option value="">{field.placeholder ?? "— None —"}</option>
                {field.options.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : field.kind === "password" ? (
              <>
                <input
                  id={field.name}
                  name={field.name}
                  type="password"
                  required={field.required}
                  autoComplete="new-password"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                {field.hint ? <p className="mt-1 text-xs text-slate-400">{field.hint}</p> : null}
              </>
            ) : (
              <input
                id={field.name}
                name={field.name}
                type={field.kind === "date" ? "date" : field.kind}
                required={field.required}
                defaultValue={field.defaultValue}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            )}
          </div>
        ))}
      </div>

      {state?.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
