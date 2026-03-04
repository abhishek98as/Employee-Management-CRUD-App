import type { PropsWithChildren } from "react";

type AlertTone = "error" | "success" | "info";

interface AlertProps extends PropsWithChildren {
  tone?: AlertTone;
}

export function Alert({ tone = "info", children }: AlertProps) {
  return <div className={`alert alert-${tone}`}>{children}</div>;
}