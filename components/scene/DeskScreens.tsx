import { clinic, readClinic, today } from "@/lib/sampleClinic";

/**
 * The three things that fold into one dashboard on /web-apps, and the
 * dashboard they fold into. One unit of the scene is 1000 pixels here.
 */
const HAND = "Caveat, cursive";
const ink = "#06070f";
const card = "#fbf8f1";
const soft = "#4a4d5c";

const sheet = (w: number, h: number, background: string, children: React.ReactNode) => (
  <div id="screen" style={{ position: "fixed", zIndex: 99, inset: "0 auto auto 0", width: w, height: h, background, color: ink, overflow: "hidden", lineHeight: 1.2 }}>
    {children}
  </div>
);

/** A ruled book, open in the middle, filled in by hand. */
function Register() {
  const left = [
    ["10.00", "check up", "✓"],
    ["10.30", "cleaning", "✓"],
    ["11.00", "filling", "✓"],
    ["11.30", "check up", "no show"],
    ["12.00", "braces", "✓"],
    ["12.30", "cleaning", ""],
  ];
  const right = [
    ["3.00", "check up", "✓"],
    ["3.30", "filling", "4.30?"],
    ["4.30", "braces", ""],
    ["5.00", "check up", "call back"],
    ["5.30", "cleaning", ""],
    ["6.30", "check up", ""],
  ];
  const page = (rows: string[][], heading: string, key: string) => (
    <div key={key} style={{ position: "relative", flex: 1, padding: "44px 40px 0 84px", background: "repeating-linear-gradient(#0000 0 116px, #7fa3c4 116px 119px) 0 26px" }}>
      <div style={{ position: "absolute", left: 66, top: 0, bottom: 0, borderLeft: "4px solid #d56a5b" }} />
      <div style={{ font: `600 74px/98px ${HAND}`, color: "#1f3576" }}>{heading}</div>
      {rows.map(([time, what, note], i) => (
        <div key={time} style={{ display: "flex", gap: 14, font: `500 58px/119px ${HAND}`, color: "#1f3576", transform: `rotate(${((i * 37) % 5) * 0.35 - 0.7}deg)`, whiteSpace: "nowrap" }}>
          <span style={{ width: 108, flex: "none" }}>{time}</span>
          <span style={{ textDecoration: note === "no show" ? "line-through" : undefined }}>{what}</span>
          <span style={{ marginLeft: "auto", color: "#b23a2a", fontSize: 46 }}>{note}</span>
        </div>
      ))}
    </div>
  );
  return sheet(
    1120,
    920,
    "#f3ead2",
    <div style={{ display: "flex", height: "100%" }}>
      {page(left, "Wed 14", "l")}
      {page(right, "evening", "r")}
      <div style={{ position: "absolute", left: 500, width: 120, top: 0, bottom: 0, background: "linear-gradient(90deg, #6b552a00, #6b552a59 50%, #6b552a00)" }} />
    </div>,
  );
}

/** Any spreadsheet that has grown for three years. */
function Spreadsheet() {
  const heads = ["Date", "Type", "Amount", "Paid", "Mode", "Balance", "Notes"];
  const rows = [
    ["12 Oct", "Filling", "1200", "1200", "UPI", "0", ""],
    ["12 Oct", "Braces", "2500", "1000", "Cash", "1500", "rest on 20th"],
    ["13 Oct", "Check up", "300", "300", "UPI", "0", ""],
    ["13 Oct", "cleaning", "900", "", "", "#REF!", "ask"],
    ["13 Oct", "Check-up", "300", "300", "Cash", "0", ""],
    ["14 Oct", "Filling", "1200", "600", "UPI", "600", "2nd visit"],
    ["14 Oct", "Cleaning", "900", "900", "Card", "0", ""],
    ["14 Oct", "Braces", "2500", "2500", "UPI", "0", ""],
    ["", "", "9800", "6800", "", "#REF!", ""],
  ];
  const cell = { borderRight: "2px solid #c9d2cc", borderBottom: "2px solid #c9d2cc", padding: "0 16px", display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "hidden" } as const;
  return sheet(
    1600,
    920,
    "#ffffff",
    <div style={{ display: "grid", gridTemplateColumns: "70px 200px 220px 200px 180px 180px 220px 1fr", gridTemplateRows: `84px repeat(${rows.length}, 1fr)`, height: "100%", fontSize: 40, color: "#22312a" }}>
      <span style={{ ...cell, background: "#1f7a4d" }} />
      {heads.map((head) => (
        <b key={head} style={{ ...cell, background: "#1f7a4d", color: "#fff" }}>
          {head}
        </b>
      ))}
      {rows.map((row, r) => [
        <span key={`n${r}`} style={{ ...cell, background: "#edf1ee", color: "#6a756f", justifyContent: "center" }}>
          {r + 2}
        </span>,
        ...row.map((value, c) => (
          <span
            key={`${r}-${c}`}
            style={{ ...cell, justifyContent: /^\d+$/.test(value) ? "flex-end" : "flex-start", background: value === "#REF!" ? "#fbd9d3" : r === 1 || r === 5 ? "#fff3bf" : undefined, color: value === "#REF!" ? "#a3281a" : undefined, fontWeight: r === 8 ? 700 : 400 }}
          >
            {value}
          </span>
        )),
      ])}
    </div>,
  );
}

function Chat() {
  const lines: [string, boolean][] = [
    ["Is doctor there on Saturday?", false],
    ["Yes 10 to 2", true],
    ["Can I come at 5 today", false],
    ["Checking the book", true],
    ["Hello?", false],
    ["What is the fee for cleaning", false],
  ];
  return sheet(
    460,
    900,
    "#dfe7ea",
    <div style={{ padding: "26px 22px", display: "flex", flexDirection: "column", gap: 14, fontSize: 38 }}>
      {lines.map(([text, mine]) => (
        <span key={text} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: 350, padding: "18px 24px", borderRadius: 30, borderBottomRightRadius: mine ? 6 : 30, borderBottomLeftRadius: mine ? 30 : 6, background: mine ? "#bfe0f0" : "#fff" }}>
          {text}
        </span>
      ))}
    </div>,
  );
}

const Heading = ({ children }: { children: string }) => <div style={{ fontSize: 40, fontWeight: 700, paddingBottom: 20 }}>{children}</div>;

function TileList() {
  return sheet(
    560,
    920,
    card,
    <div style={{ padding: "10px 24px 0 0" }}>
      <Heading>Today</Heading>
      {today.slice(5, 12).map(({ time, what, state }) => (
        <div key={time} style={{ display: "flex", gap: 20, alignItems: "center", height: 118, borderTop: `3px solid ${ink}26`, fontSize: 36 }}>
          <b style={{ width: 108 }}>{time}</b>
          <span>{what}</span>
          <span style={{ marginLeft: "auto", fontSize: 31, color: soft }}>{state}</span>
        </div>
      ))}
    </div>,
  );
}

function TileChart() {
  const { bars } = readClinic("day", "All");
  return sheet(
    800,
    920,
    card,
    <div style={{ padding: "10px 24px 0", height: "100%", position: "relative" }}>
      <Heading>Appointments by hour</Heading>
      <div style={{ position: "absolute", inset: "110px 24px 84px", display: "flex", alignItems: "flex-end", gap: 14, borderBottom: `3px solid ${ink}` }}>
        {bars.map(({ label, value }) => (
          <div key={label} style={{ flex: 1, height: `${value * 46}%`, background: ink, borderRadius: "10px 10px 0 0" }} />
        ))}
      </div>
      <div style={{ position: "absolute", inset: "auto 24px 24px", display: "flex", gap: 14, fontSize: 34 }}>
        {bars.map(({ label }) => (
          <span key={label} style={{ flex: 1, textAlign: "center" }}>
            {label}
          </span>
        ))}
      </div>
    </div>,
  );
}

function TileChat() {
  return sheet(
    460,
    450,
    card,
    <div style={{ padding: "10px 0 0 0" }}>
      <Heading>Messages to answer</Heading>
      {["Can I come at 5 today?", "Fee for cleaning?"].map((text) => (
        <div key={text} style={{ borderTop: `3px solid ${ink}26`, padding: "26px 0", fontSize: 36 }}>
          {text}
          <div style={{ color: soft, fontSize: 31, marginTop: 8 }}>Reply with free times</div>
        </div>
      ))}
    </div>,
  );
}

function DashboardBase() {
  const { total, missed } = readClinic("day", "All");
  return sheet(
    1970,
    1210,
    card,
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 40, height: 190, padding: "0 56px", fontSize: 38 }}>
        <b style={{ fontSize: 50, marginRight: "auto" }}>{clinic}</b>
        <span style={{ color: soft }}>Sample data</span>
        <span>Wednesday 14 October</span>
      </div>
      <div style={{ position: "absolute", left: 1455, top: 720, width: 460, borderTop: `3px solid ${ink}26`, paddingTop: 26, fontSize: 36 }}>
        <div style={{ fontSize: 170, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1 }}>{total}</div>
        <div style={{ marginTop: 12 }}>appointments today</div>
        <div style={{ color: soft, marginTop: 6 }}>{missed} missed</div>
      </div>
    </>,
  );
}

export const deskScreens = {
  register: <Register />,
  spreadsheet: <Spreadsheet />,
  chat: <Chat />,
  "tile-list": <TileList />,
  "tile-chart": <TileChart />,
  "tile-chat": <TileChat />,
  dashboard: <DashboardBase />,
};
