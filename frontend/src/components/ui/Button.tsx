import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = PropsWithChildren<
  {
    variant?: ButtonVariant;
    block?: boolean;
  } & ButtonHTMLAttributes<HTMLButtonElement>
>;

export function Button({ variant = "primary", block = false, className = "", children, ...rest }: ButtonProps) {
  const classes = ["btn", `btn-${variant}`, block ? "btn-block" : "", className].filter(Boolean).join(" ");

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}