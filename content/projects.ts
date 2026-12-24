/**
 * Work for real clients. The facts and pictures come from each project's own
 * repository; the software is pictured with its built-in sample data.
 *
 * `permission` says whether the client has agreed to be shown. Until it is
 * true the project appears in development and on preview deployments only,
 * never on the public site. `url` stays empty until the address was opened and
 * found working.
 */
/** A whole website from top to bottom, cut into pieces so that only what is looked at is fetched. */
export type Strip = { src: string; width: number; heights: number[]; alt: string };
export type Picture = { src: string; width: number; height: number; alt: string };
export type BuiltProject = {
  slug: string;
  client: string;
  title: string;
  /** One or two sentences, in the visitor's words. */
  built: string;
  body: string;
  services: string;
  year: number;
  url: string;
  /** Said beside the pictures, when something about them needs saying. */
  note?: string;
  /** The website as seen on a computer and on a phone. Visitors scroll it inside its window. */
  page: Strip;
  phone: Strip;
  more: (Picture & { caption: string })[];
  permission: boolean;
};

const picture = (name: string, height: number, alt: string, width = 1280): Picture => ({ src: `/stills/work/${name}`, width, height, alt });
const page = (name: string, client: string, heights: number[]): Strip => ({ src: `/stills/work/${name}-page`, width: 1280, heights, alt: `The ${client} website on a computer` });
const phone = (name: string, client: string, heights: number[]): Strip => ({ src: `/stills/work/${name}-phone`, width: 720, heights, alt: `The ${client} website on a phone` });

export const builtProjects: BuiltProject[] = [
  {
    slug: "muscle-house",
    client: "Muscle House Gym",
    title: "A website, and the front desk behind it",
    built: "A website for a gym in HSR Layout, and the touchscreen at its entrance where people join, enquire and pay.",
    body: "The website is as dark and loud as the training floor, with a gallery of the gym's own photographs. Members can log in, see the plans and message the gym on WhatsApp to join. The owner changes plan prices and memberships on a private page.\n\nAt the entrance, a touchscreen takes someone from choosing a plan to registering and paying by UPI, card or cash. Staff check payments, follow up enquiries and print the forms from their own dashboard.\n\nThe front desk software runs on the gym's own computer, so what people fill in there stays in the building.",
    services: "Website, member login, front desk touchscreen, staff dashboard",
    year: 2026,
    url: "",
    page: page("muscle-house", "Muscle House Gym", [1600, 1600, 1600, 1600, 1600, 1600, 1600, 1490]),
    phone: phone("muscle-house", "Muscle House Gym", [2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 1498]),
    more: [
      { ...picture("muscle-house-kiosk", 800, "The first screen at the entrance: join the gym, enquire, or continue an enquiry"), caption: "The touchscreen at the entrance. Demo version." },
      { ...picture("muscle-house-plans", 800, "Choosing a membership plan on the touchscreen"), caption: "Choosing a plan, the first of five steps. Sample data." },
    ],
    permission: true,
  },
  {
    slug: "namma-physio",
    client: "Namma Physiotherapy Centre",
    title: "A calm website, and billing that works offline",
    built: "A website that takes appointment requests for a clinic in JP Nagar, and billing software that runs on the clinic's own laptop.",
    body: "Patients find the treatment they need, read who will treat them, and ask for a visit at the clinic or at home.\n\nBehind it is software made for this one clinic: patients, appointments, invoices, receipts and detailed physiotherapy bills, signed and stamped. Reports show what was collected and what is still due.\n\nThe billing works without the internet, and the patient records are kept on the clinic's laptop.",
    services: "Website, appointment requests, billing and clinic software",
    year: 2026,
    url: "",
    page: page("namma-physio", "Namma Physiotherapy Centre", [1600, 1600, 1600, 1600, 506]),
    phone: phone("namma-physio", "Namma Physiotherapy Centre", [2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 453]),
    more: [{ ...picture("namma-physio-billing", 800, "The billing software: today's collections, appointment requests and revenue by month"), caption: "The billing software. The patients and amounts are sample data." }],
    permission: true,
  },
  {
    slug: "regain",
    client: "Regain Physiotherapy & Rehab",
    title: "From search to session in three steps",
    built: "A website for a clinic in Parappana Agrahara where a patient picks a treatment, a day and a time, and sends it on WhatsApp.",
    body: "The booking card is the first thing a patient sees. It offers only times when the clinic is open, then opens WhatsApp with the request already written. The clinic replies to confirm.\n\nNothing the patient types is stored by the website, and there is no new system for the clinic to learn.\n\nEach treatment has its own page, written so that people nearby can find it.",
    services: "Website, booking through WhatsApp",
    year: 2026,
    url: "",
    page: page("regain", "Regain Physiotherapy & Rehab", [1600, 1600, 1600, 1600, 1396]),
    phone: phone("regain", "Regain Physiotherapy & Rehab", [2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 2400, 751]),
    more: [],
    permission: true,
  },
  {
    slug: "endo-dental",
    client: "Endo Dental Clinic",
    title: "A dentist's website you travel through",
    built: "A website for a dental clinic in Thanisandra that opens with a flight through a tunnel of pictures and lets you turn a tooth in 3D.",
    body: "Most dental websites look alike. This one moves: a tunnel of pictures to travel through, particles that gather into a tooth, and a 3D tooth to turn, look inside and take apart.\n\nIt also does the plain work, with a page for each treatment and a short form to ask for an appointment.",
    services: "Website, 3D and motion",
    year: 2026,
    url: "",
    note: "In progress, and shown here scene by scene. The photographs are stand-ins until the clinic's own are taken.",
    page: page("endo-dental", "Endo Dental Clinic", [1600, 1600, 1600, 1600, 800]),
    phone: phone("endo-dental", "Endo Dental Clinic", [2400, 2400, 2400, 2400, 1297]),
    more: [],
    permission: true,
  },
];

/** What may be shown here: everything while previewing, only what the client agreed to in public. */
export const projectsToShow = (env: Record<string, string | undefined> = process.env, all = builtProjects) =>
  env.NODE_ENV === "development" || env.VERCEL_ENV === "preview" ? all : all.filter(({ permission }) => permission);
