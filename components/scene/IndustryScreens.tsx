import { Bar, Line, PhoneScreen, title } from "./phone";

/** One invented business for each trade page: the phone screen that answers what its customers ask first. */
const fern = { paper: "#f4f8f2", ink: "#0f3d3a", accent: "#ff8a5c", rule: "#0f3d3a2b" };

function Dental() {
  return (
    <PhoneScreen background={fern.paper} colour={fern.ink}>
      <div style={{ fontWeight: 600 }}>Little Fern Dental</div>
      <div style={{ ...title, margin: "16px 0 14px" }}>Treatments and fees</div>
      <div style={{ marginBottom: 28 }}>About what each visit costs. The dentist confirms it before starting.</div>
      {[["Check-up", "₹300"], ["Cleaning", "₹900"], ["Filling", "from ₹1,200"], ["Root canal", "from ₹4,500"], ["Children's visit", "₹300"]].map(([name, fee]) => (
        <Line key={name} rule={fern.rule} pad={25}>
          <span style={{ fontSize: 30, fontWeight: 600 }}>{name}</span>
          <span style={{ fontSize: 28 }}>{fee}</span>
        </Line>
      ))}
      <Bar background={fern.accent} colour="#2b1206" style={{ margin: "12px 0 26px" }}>
        Request an appointment
      </Bar>
      <div style={{ background: "#bfdccb", borderRadius: 26, padding: "28px 30px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>
          <b style={{ fontSize: 29 }}>Directions</b>
          <br />
          Parking behind the building
        </span>
        <span style={{ fontSize: 40 }}>→</span>
      </div>
    </PhoneScreen>
  );
}

function Physio() {
  const rule = "#1d2a5a2b";
  return (
    <PhoneScreen background="#eef0fb" colour="#1d2a5a">
      <div style={{ fontWeight: 600 }}>Stillwater Physiotherapy</div>
      <div style={{ background: "#1d2a5a", color: "#fff", borderRadius: 34, padding: "38px 36px 36px", margin: "30px 0 34px" }}>
        <div style={{ ...title, fontSize: 58 }}>In pain today?</div>
        <div style={{ margin: "18px 0 28px" }}>Call and speak to a physiotherapist, not a machine.</div>
        <Bar background="#ff6f61" colour="#2a0905">
          Call now
        </Bar>
      </div>
      {[["Back and neck pain", "Sitting, lifting, sleeping badly"], ["Knee and ankle", "Sprains, stairs, running"], ["After surgery", "Getting moving again, step by step"]].map(([name, text]) => (
        <Line key={name} rule={rule} pad={24}>
          <span style={{ fontSize: 31, fontWeight: 600 }}>
            {name}
            <span style={{ display: "block", fontSize: 25, fontWeight: 400, marginTop: 5 }}>{text}</span>
          </span>
          <span style={{ fontSize: 32 }}>→</span>
        </Line>
      ))}
      <Line rule={rule} pad={30}>
        <span style={{ fontSize: 31, fontWeight: 600 }}>We also visit at home</span>
        <span style={{ width: 66, height: 38, borderRadius: 40, background: "#1d2a5a", position: "relative" }}>
          <span style={{ position: "absolute", right: 5, top: 5, width: 28, height: 28, borderRadius: 28, background: "#fff" }} />
        </span>
      </Line>
      <div style={{ borderTop: `2px solid ${rule}`, paddingTop: 26 }}>Your first session: 45 minutes, wear loose clothes.</div>
    </PhoneScreen>
  );
}

function GymFloor() {
  return (
    <PhoneScreen background="#1b1f18" colour="#f6f2ea">
      <div style={{ opacity: 0.8 }}>Ironleaf Gym</div>
      <div style={{ ...title, margin: "16px 0 34px" }}>Come once, for free</div>
      <svg viewBox="0 0 512 300" width="512" height="300" style={{ display: "block", borderRadius: 30, background: "#2c312a" }}>
        <path d="M0 232h512v68H0Z" fill="#3a4035" />
        <g fill="none" stroke="#d8ff5e" strokeWidth="13" strokeLinecap="round">
          <path d="M96 176h320M84 112v128M116 130v92M428 112v128M396 130v92M148 176v84M364 176v84" />
        </g>
      </svg>
      <Bar background="#d8ff5e" colour="#171b12" style={{ margin: "28px 0 34px" }}>
        Book a trial visit
      </Bar>
      {[["One month", "₹2,000"], ["Three months", "₹5,400"], ["One year", "₹18,000"]].map(([name, fee]) => (
        <Line key={name} rule="#3a4035" pad={24}>
          <span style={{ fontSize: 30, fontWeight: 600 }}>{name}</span>
          <span style={{ fontSize: 30 }}>{fee}</span>
        </Line>
      ))}
      <Line rule="#3a4035" pad={26}>
        <span style={{ fontSize: 30, fontWeight: 600 }}>
          Next class
          <span style={{ display: "block", fontSize: 25, fontWeight: 400, opacity: 0.8, marginTop: 5 }}>Barbell club, 18:00</span>
        </span>
        <span style={{ fontSize: 26, opacity: 0.9 }}>4 places</span>
      </Line>
    </PhoneScreen>
  );
}

function Salon() {
  const rule = "#3b142026";
  return (
    <PhoneScreen background="#f7e9e0" colour="#3b1420">
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
        <span>Copper Comb Salon</span>
        <span style={{ color: "#a23521" }}>Open till 20:00</span>
      </div>
      <div style={{ ...title, margin: "20px 0 30px" }}>Price list</div>
      {[["Haircut", "₹400"], ["Haircut and wash", "₹550"], ["Colour", "from ₹1,800"], ["Beard trim", "₹200"], ["Bridal", "ask us"]].map(([name, fee]) => (
        <Line key={name} rule={rule} pad={22}>
          <span style={{ fontSize: 31, fontWeight: 600 }}>{name}</span>
          <span style={{ fontSize: 28 }}>{fee}</span>
        </Line>
      ))}
      <Bar background="#b8432f" colour="#fff" style={{ margin: "14px 0 32px" }}>
        Book on WhatsApp
      </Bar>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {["#5a2030", "#d98f6a", "#8d4a3a"].map((hair, i) => (
          <svg key={hair} viewBox="0 0 100 130" style={{ background: "#fffaf5", borderRadius: 22 }}>
            <ellipse cx="50" cy="66" rx="19" ry="25" fill="#edc6ac" />
            <path
              d={["M26 104c-8-40-2-80 24-80s32 40 24 80c-6-14-4-36-10-48-10 0-18-4-22-10-6 8-10 30-16 58Z", "M28 66c-4-28 6-44 23-44s26 14 21 44c-3-10-8-16-12-20-10 4-26 4-32 20Z", "M22 118c-2-54 2-96 28-96s30 42 28 96c-10-16-8-48-14-62-8-2-14-6-14-6s-6 4-14 6c-6 14-4 46-14 62Z"][i]}
              fill={hair}
            />
          </svg>
        ))}
      </div>
    </PhoneScreen>
  );
}

export const industryScreens = { dental: <Dental />, physio: <Physio />, "gym-floor": <GymFloor />, salon: <Salon /> };
