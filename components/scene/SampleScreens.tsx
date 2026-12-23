import type { ReactNode } from "react";

/**
 * Invented businesses, drawn only to show what a finished screen looks like.
 * Photographed by scripts/render-stills.ts and shown inside the ribbon with
 * the caption "Sample design".
 */
const box = (w: number, h: number, children: ReactNode, background: string, corners = 26) => (
  <div id="screen" style={{ position: "fixed", zIndex: 99, inset: "0 auto auto 0", width: w, height: h, background, overflow: "hidden", borderRadius: corners }}>
    {children}
  </div>
);

const teal = "#0f3d3a";

function Clinic() {
  return box(
    1280,
    786,
    <div style={{ color: teal, height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40, padding: "26px 56px", fontSize: 21, fontWeight: 500 }}>
        <b style={{ fontSize: 27, marginRight: "auto", letterSpacing: "-0.02em" }}>Little Fern Dental</b>
        <span>Treatments</span>
        <span>Fees</span>
        <span>Find us</span>
        <span style={{ background: teal, color: "#f4f8f2", padding: "13px 26px", borderRadius: 40 }}>Call the clinic</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", flex: 1, padding: "10px 56px 48px", gap: 48 }}>
        <div style={{ alignSelf: "center" }}>
          <div style={{ fontSize: 84, lineHeight: 0.98, fontWeight: 700, letterSpacing: "-0.045em" }}>Gentle dentistry, clear fees.</div>
          <div style={{ fontSize: 25, lineHeight: 1.45, margin: "26px 0 34px", maxWidth: 500 }}>
            See what each treatment costs before you visit, and pick a time that suits you.
          </div>
          <span style={{ display: "inline-block", background: "#ff8a5c", color: "#2b1206", fontWeight: 700, fontSize: 24, padding: "20px 34px", borderRadius: 50 }}>
            Request an appointment
          </span>
        </div>
        <div style={{ background: "#bfdccb", borderRadius: 220, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 250, height: 290, transform: "translate(-50%,-50%)" }}>
            <svg viewBox="0 0 100 116" width="100%" height="100%">
              <path
                d="M50 14C41 6 25 2 14 12 2 24 6 42 13 54c6 11 6 24 9 40 2 12 5 20 11 20 8 0 6-34 17-34s9 34 17 34c6 0 9-8 11-20 3-16 3-29 9-40 7-12 11-30-1-42C75 2 59 6 50 14Z"
                fill="#fdfcf6"
              />
              <path d="M24 26c4-7 11-9 17-7" stroke="#bfdccb" strokeWidth="5" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        </div>
      </div>
    </div>,
    "#f4f8f2",
  );
}

function Gym() {
  const slots = [
    ["6:00", "Strength basics", "4 places"],
    ["7:30", "Morning mobility", "9 places"],
    ["18:00", "Barbell club", "Full"],
    ["19:15", "Conditioning", "6 places"],
  ];
  return box(
    600,
    1296,
    <div style={{ color: "#f6f2ea", padding: "96px 44px 0", height: "100%" }}>
      <div style={{ fontSize: 26, opacity: 0.7 }}>Ironleaf Gym</div>
      <div style={{ fontSize: 66, lineHeight: 1, fontWeight: 700, letterSpacing: "-0.04em", margin: "14px 0 34px" }}>Book a class</div>
      <div style={{ display: "flex", gap: 12, marginBottom: 34 }}>
        {["Mon 5", "Tue 6", "Wed 7", "Thu 8"].map((day, i) => (
          <div key={day} style={{ flex: 1, textAlign: "center", padding: "18px 0", borderRadius: 18, fontSize: 25, lineHeight: 1.25, fontWeight: 600, background: i === 1 ? "#d8ff5e" : "#2c312a", color: i === 1 ? "#171b12" : "#f6f2ea" }}>
            {day.split(" ")[0]}
            <br />
            {day.split(" ")[1]}
          </div>
        ))}
      </div>
      {slots.map(([time, name, left], i) => (
        <div key={time} style={{ display: "flex", alignItems: "center", gap: 24, padding: "44px 0", borderTop: "2px solid #373d34", opacity: left === "Full" ? 0.5 : 1 }}>
          <b style={{ fontSize: 30, width: 88 }}>{time}</b>
          <div style={{ flex: 1, fontSize: 29, fontWeight: 600, lineHeight: 1.2 }}>
            {name}
            <div style={{ fontSize: 22, fontWeight: 400, opacity: 0.7, marginTop: 5 }}>{left}</div>
          </div>
          {i === 1 && <span style={{ background: "#d8ff5e", color: "#171b12", fontSize: 23, fontWeight: 700, padding: "12px 20px", borderRadius: 30 }}>Booked</span>}
        </div>
      ))}
      <div style={{ marginTop: 34, background: "#d8ff5e", color: "#171b12", textAlign: "center", fontWeight: 700, fontSize: 30, padding: "30px 0", borderRadius: 24 }}>
        Show my entry code
      </div>
    </div>,
    "#1b1f18",
    92,
  );
}

/** Transparent: the ribbon itself is the line, so this holds only what a chart needs around it. */
function Chart() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return box(
    1280,
    802,
    <div style={{ color: "#06070f", position: "relative", height: "100%" }}>
      <div style={{ position: "absolute", left: 24, top: 6 }}>
        <div style={{ fontSize: 30, fontWeight: 600 }}>Appointments this week</div>
        <div style={{ fontSize: 124, lineHeight: 1, fontWeight: 700, letterSpacing: "-0.05em" }}>46</div>
        <div style={{ fontSize: 26, color: "#4a4d5c", marginTop: 8 }}>Sample data</div>
      </div>
      {[0.36, 0.53, 0.7].map((y) => (
        <div key={y} style={{ position: "absolute", left: 24, right: 24, top: `${y * 100}%`, borderTop: "2px solid #06070f1f" }} />
      ))}
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 14, display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 600 }}>
        {days.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </div>,
    "transparent",
  );
}

export const sampleScreens = { browser: <Clinic />, phone: <Gym />, chart: <Chart /> };
