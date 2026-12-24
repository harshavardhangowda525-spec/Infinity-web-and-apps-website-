import { Bar, Line, PhoneScreen, title } from "./phone";

/**
 * Three invented apps, two moments each: the screen someone acts on and the
 * screen that answers. Photographed for the film on /apps, "Concept design".
 */
const copper = { paper: "#f7e9e0", ink: "#3b1420", accent: "#b8432f", rule: "#3b142026" };

function BookingPick() {
  const times = ["11:00", "11:45", "14:30", "15:15", "17:00", "18:30"];
  return (
    <PhoneScreen background={copper.paper} colour={copper.ink}>
      <div style={{ fontWeight: 600 }}>Copper Comb Salon</div>
      <div style={{ ...title, margin: "16px 0 38px" }}>Choose a time</div>
      {[["Haircut and wash", "45 min", true], ["Colour", "2 hours", false], ["Beard trim", "20 min", false]].map(([name, time, on]) => (
        <Line key={String(name)} rule={copper.rule}>
          <span style={{ fontWeight: 600, fontSize: 30 }}>
            {name}
            <span style={{ display: "block", fontSize: 23, fontWeight: 400, opacity: 0.75, marginTop: 4 }}>{time}</span>
          </span>
          <span style={{ width: 44, height: 44, borderRadius: 44, border: `3px solid ${copper.ink}`, background: on ? copper.accent : "transparent" }} />
        </Line>
      ))}
      <div style={{ borderTop: `2px solid ${copper.rule}`, padding: "34px 0 20px", fontWeight: 600, fontSize: 30 }}>Saturday 10</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {times.map((time) => (
          <span key={time} style={{ textAlign: "center", padding: "24px 0", borderRadius: 18, fontWeight: 600, fontSize: 28, background: time === "14:30" ? copper.ink : "#fffaf5", color: time === "14:30" ? "#fff" : copper.ink }}>
            {time}
          </span>
        ))}
      </div>
      <Bar background={copper.accent} colour="#fff" style={{ marginTop: 44 }}>
        Book 14:30
      </Bar>
    </PhoneScreen>
  );
}

function BookingDone() {
  return (
    <PhoneScreen background={copper.accent} colour="#fff6ef">
      <div style={{ fontWeight: 600 }}>Copper Comb Salon</div>
      <div style={{ ...title, fontSize: 84, margin: "210px 0 30px" }}>You are booked.</div>
      <div style={{ fontSize: 34, lineHeight: 1.35 }}>Saturday 10, 14:30</div>
      <div style={{ fontSize: 28, marginTop: 8 }}>Haircut and wash, 45 min</div>
      <div style={{ marginTop: 90 }}>
        <Line rule="#ffffff55">
          <span>Add to calendar</span>
          <span>→</span>
        </Line>
        <Line rule="#ffffff55">
          <span>Directions</span>
          <span>→</span>
        </Line>
        <Line rule="#ffffff55">
          <span>Move or cancel</span>
          <span>→</span>
        </Line>
      </div>
    </PhoneScreen>
  );
}

const lime = "#d8ff5e";

function MemberHome() {
  return (
    <PhoneScreen background="#1b1f18" colour="#f6f2ea">
      <div style={{ opacity: 0.8 }}>Ironleaf Gym</div>
      <div style={{ ...title, margin: "16px 0 44px" }}>Your membership</div>
      <div style={{ background: lime, color: "#171b12", borderRadius: 34, padding: "40px 38px 38px" }}>
        <div style={{ fontWeight: 600 }}>Three-month plan</div>
        <div style={{ fontSize: 150, lineHeight: 1, fontWeight: 700, letterSpacing: "-0.06em", margin: "36px 0 6px" }}>41</div>
        <div style={{ fontSize: 30, fontWeight: 600 }}>days left</div>
        <div style={{ height: 14, borderRadius: 14, background: "#171b1233", marginTop: 34 }}>
          <div style={{ width: "55%", height: "100%", borderRadius: 14, background: "#171b12" }} />
        </div>
      </div>
      <div style={{ marginTop: 40 }}>
        <Line rule="#3a4035">
          <span>Next class</span>
          <b>Tue 7:30</b>
        </Line>
        <Line rule="#3a4035">
          <span>Visits this month</span>
          <b>9</b>
        </Line>
      </div>
      <Bar background="#f6f2ea" colour="#171b12" style={{ marginTop: 34 }}>
        Show my entry code
      </Bar>
    </PhoneScreen>
  );
}

function MemberCode() {
  const n = 13;
  const corner = (x: number, y: number) => [[0, 0], [n - 4, 0], [0, n - 4]].some(([a, b]) => x >= a! && x < a! + 4 && y >= b! && y < b! + 4);
  const cells = Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)] as const).filter(([x, y]) => !corner(x, y) && (x * 7 + y * 11 + x * y * 3 + ((x * 13) ^ (y * 5))) % 5 < 2);
  return (
    <PhoneScreen background={lime} colour="#171b12">
      <div style={{ fontWeight: 600 }}>Ironleaf Gym</div>
      <div style={{ ...title, margin: "16px 0 70px" }}>Hold this at the door</div>
      <svg viewBox={`0 0 ${n} ${n}`} width="512" height="512" style={{ display: "block" }}>
        {[[0, 0], [n - 3, 0], [0, n - 3]].map(([x, y]) => (
          <g key={`${x} ${y}`}>
            <rect x={x! + 0.25} y={y! + 0.25} width="2.5" height="2.5" rx="0.6" fill="none" stroke="#171b12" strokeWidth="0.5" />
            <rect x={x! + 1} y={y! + 1} width="1" height="1" rx="0.25" fill="#171b12" />
          </g>
        ))}
        {cells.map(([x, y]) => (
          <rect key={`${x} ${y}`} x={x + 0.06} y={y + 0.06} width="0.88" height="0.88" rx="0.24" fill="#171b12" />
        ))}
      </svg>
      <div style={{ marginTop: 70, fontSize: 34, fontWeight: 700 }}>Morning mobility, 7:30</div>
      <div style={{ marginTop: 8 }}>Changes every minute, so it cannot be shared.</div>
    </PhoneScreen>
  );
}

const banyan = { paper: "#fbf6e6", ink: "#13315c", accent: "#f2b705", rule: "#13315c26" };

function OrderList() {
  const things: [string, string, number, string][] = [
    ["Filter coffee, 250 g", "₹180", 1, "#7a4a2b"],
    ["Ragi biscuits", "₹90", 2, "#c98a4b"],
    ["Groundnut oil, 1 l", "₹240", 1, "#e5b93c"],
    ["Mango pickle", "₹150", 0, "#d9622b"],
  ];
  return (
    <PhoneScreen background={banyan.paper} colour={banyan.ink}>
      <div style={{ fontWeight: 600 }}>Banyan Street Store</div>
      <div style={{ ...title, margin: "16px 0 36px" }}>Your usual</div>
      {things.map(([name, price, count, colour]) => (
        <Line key={name} rule={banyan.rule} pad={28}>
          <span style={{ width: 92, height: 92, borderRadius: 24, background: colour, flex: "none" }} />
          <span style={{ flex: 1, fontWeight: 600, fontSize: 28 }}>
            {name}
            <span style={{ display: "block", fontWeight: 400, fontSize: 25, marginTop: 4 }}>{price}</span>
          </span>
          <span style={{ width: 60, height: 60, borderRadius: 60, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 28, background: count ? banyan.ink : "transparent", color: count ? "#fff" : banyan.ink, border: `3px solid ${banyan.ink}` }}>
            {count || "+"}
          </span>
        </Line>
      ))}
      <Line rule={banyan.rule} pad={34}>
        <span style={{ fontSize: 30 }}>Total</span>
        <b style={{ fontSize: 40 }}>₹600</b>
      </Line>
      <Bar background={banyan.accent} colour={banyan.ink}>
        Order for today
      </Bar>
    </PhoneScreen>
  );
}

function OrderWay() {
  return (
    <PhoneScreen background={banyan.ink} colour={banyan.paper}>
      <div style={{ fontWeight: 600 }}>Banyan Street Store</div>
      <div style={{ ...title, margin: "16px 0 0" }}>Your order is on its way</div>
      <svg viewBox="0 0 512 560" width="512" height="560" fill="none" style={{ display: "block", margin: "20px 0" }}>
        <path d="M60 510C60 400 250 430 250 320S90 240 130 150 330 110 440 60" stroke="#fbf6e633" strokeWidth="22" strokeLinecap="round" />
        <path d="M60 510C60 400 250 430 250 320S90 240 130 150" stroke={banyan.accent} strokeWidth="22" strokeLinecap="round" />
        <circle cx="60" cy="510" r="26" fill={banyan.paper} />
        <circle cx="130" cy="150" r="42" fill={banyan.accent} />
        <circle cx="130" cy="150" r="17" fill={banyan.ink} />
        <path d="M440 78c-22-28-32-40-32-56a32 32 0 0 1 64 0c0 16-10 28-32 56Z" fill={banyan.paper} transform="translate(0 6)" />
      </svg>
      <Line rule="#fbf6e63d">
        <span>Packed</span>
        <b>16:05</b>
      </Line>
      <Line rule="#fbf6e63d">
        <span>Left the shop</span>
        <b>16:20</b>
      </Line>
      <Line rule="#fbf6e63d">
        <span>With you by</span>
        <b style={{ color: banyan.accent }}>16:40</b>
      </Line>
    </PhoneScreen>
  );
}

export const appScreens = {
  "booking-1": <BookingPick />,
  "booking-2": <BookingDone />,
  "member-1": <MemberHome />,
  "member-2": <MemberCode />,
  "order-1": <OrderList />,
  "order-2": <OrderWay />,
};
