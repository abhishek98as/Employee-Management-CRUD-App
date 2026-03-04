import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, id, error, className = "", ...rest }: InputProps) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <input id={id} className={["field-input", error ? "field-input-error" : "", className].join(" ")} {...rest} />
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}