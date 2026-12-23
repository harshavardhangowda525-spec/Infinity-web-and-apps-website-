import type { ReactNode } from "react";

export const PHONE_SCREEN = { width: 600, height: 1296 };

/** One phone screen at the size it is photographed, with its corners cut to fit the ribbon. */
export function PhoneScreen({ background, colour, children }: { background: string; colour: string; children: ReactNode }) {
  return (
    <div
      id="screen"
      style={{ position: "fixed", zIndex: 99, inset: "0 auto auto 0", ...PHONE_SCREEN, background, color: colour, overflow: "hidden", borderRadius: 92, padding: "92px 44px 88px", display: "flex", flexDirection: "column", justifyContent: "space-between", lineHeight: 1.25, fontSize: 27 }}
    >
      {children}
    </div>
  );
}

export const title = { fontSize: 64, lineHeight: 1, fontWeight: 700, letterSpacing: "-0.04em" } as const;

export function Line({ rule, children, pad = 26 }: { rule: string; children: ReactNode; pad?: number }) {
  return <div style={{ flex: "1 0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, padding: `${pad}px 0`, borderTop: `2px solid ${rule}` }}>{children}</div>;
}

export function Bar({ background, colour, children, style }: { background: string; colour: string; children: ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background, color: colour, textAlign: "center", fontWeight: 700, fontSize: 30, padding: "29px 0", borderRadius: 24, ...style }}>{children}</div>;
}
