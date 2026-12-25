import type { Kind } from "@/lib/designKinds";

export type Industry = {
  slug: string;
  /** As in "Websites for …". */
  plural: string;
  title: string;
  /** What people type when they look for someone to build one. */
  service: string;
  lead: string;
  description: string;
  picture: string;
  /** Says what the sample screen shows, for people who cannot see it. */
  pictureAlt: string;
  problem: string;
  problemMore: string;
  features: [title: string, text: string][];
  questions: [question: string, answer: string][];
  /** The template in the restyle demo that suits them. */
  kind: Kind;
};

/**
 * The four trade pages. The page is one template; everything it says is here
 * and is written for that trade alone. Health pages promise no result of any
 * treatment and tell no patient’s story.
 */
export const industries: Industry[] = [
  {
    slug: "dental-clinics",
    plural: "Dental clinics",
    title: "Websites for dental clinics",
    service: "Dental clinic website design",
    lead: "New patients compare two or three clinics on their phone before they call one. Give them the answers the others leave out.",
    description: "Websites for dental clinics: treatments and approximate fees, appointment requests, directions and parking, all readable on a phone.",
    picture: "trade-dental",
    pictureAlt: "A phone showing Little Fern Dental: treatments with approximate fees, a button to request an appointment, and directions with parking behind the building.",
    problem: "“How much is a root canal, roughly?”",
    problemMore:
      "Most people will not ask that on the phone. They look for it, do not find it, and try the next clinic. A page that names the treatment, explains it in two lines and gives an approximate fee answers the question before it costs you a patient.",
    features: [
      ["Treatments in plain words", "What each one is, how many visits it usually takes and who it is for. No textbook terms."],
      ["Approximate fees", "A range or a “from” price, with a clear line saying the dentist confirms it before starting. You decide what to show."],
      ["Appointment requests", "Name, number and a preferred time. It reaches your front desk, who calls back to confirm."],
      ["Directions and parking", "The landmark, which floor, whether there is a lift and where to leave the car. One tap opens the map."],
      ["The dentist, properly introduced", "Your name, registration, qualifications and a real photo, because people want to know whose chair it is."],
    ],
    questions: [
      ["Do we have to publish our fees?", "No. Some clinics show ranges, some only the consultation fee. We will show you both ways and you choose."],
      ["Can patients book a time by themselves?", "A request form is part of a normal website. A live calendar connected to your appointment book is a custom feature with its own fixed quote."],
      ["Can we show before and after photos?", "Only with each patient’s written permission, and only if your council’s advertising rules allow it. Please check those first; we will not add a photo without the permission."],
      ["Is patient information kept on the website?", "A website should not hold treatment records. The form asks for a name, a number and a time, and nothing medical."],
    ],
    kind: "clinic",
  },
  {
    slug: "physiotherapy",
    plural: "Physiotherapy",
    title: "Websites for physiotherapists",
    service: "Physiotherapy clinic website design",
    lead: "Someone who cannot turn their neck this morning is not going to read ten pages. They need to know you can see them, and how to reach you now.",
    description: "Websites for physiotherapy clinics: conditions explained simply, home visits, what a first session is like, and a fast way to reach you today.",
    picture: "trade-physio",
    pictureAlt: "A phone showing Stillwater Physiotherapy: a large In pain today panel with a call button, common conditions, and a note that they visit at home.",
    problem: "“Can you see my father today? He can’t take the stairs.”",
    problemMore:
      "That is the real question, and a map listing does not answer it. Do you visit at home? Which areas? What happens in the first session? Does he need a scan or a letter first? Your site should answer all four before the phone rings.",
    features: [
      ["In pain today", "A panel at the very top with your number and the hours you pick up, for the person who cannot wait."],
      ["Conditions, explained simply", "Back, neck, knee, shoulder, after surgery, after a stroke. What it may feel like and how you usually begin, with no promise of a cure."],
      ["Home visits", "Which areas you cover, on which days, and what to keep ready: a firm bed, loose clothes, old reports."],
      ["What happens in a first session", "How long it takes, what you ask, what you check, and that they can stop at any time. It takes the worry out of the first visit."],
      ["Exercises to take home", "Short pages or videos of your own, so nobody has to remember six exercises from one session."],
    ],
    questions: [
      ["We are two people without a front desk. Who handles the enquiries?", "They come to your phone, by call, WhatsApp or email, whichever you check between patients."],
      ["Can we say that we cure back pain?", "We would advise against it, and we will not write it. Saying what you treat and how you work is honest, and it is more convincing."],
      ["Can people pay for a package of sessions online?", "Yes. Online payment is an extra with a fixed quote, and you can add it later."],
      ["Do you take the photos?", "Good phone photos of your real room are enough to begin. We will tell you which ones to take."],
    ],
    kind: "clinic",
  },
  {
    slug: "gyms",
    plural: "Gyms",
    title: "Websites for gyms",
    service: "Gym website design",
    lead: "People decide about a gym before they walk in: the price, the crowd at 7 pm and whether they will feel out of place. Show them.",
    description: "Websites for gyms: memberships with prices, trial visits, trainers, class times and photos of the real floor.",
    picture: "trade-gym-floor",
    pictureAlt: "A phone showing Ironleaf Gym: a free first visit, membership prices for one month, three months and one year, and the next class with places left.",
    problem: "“DM for price.”",
    problemMore:
      "Nobody sends that message. They go to the gym that shows its price, its timings and its actual floor. Your Instagram brings people to the door; the website is where they find out what it costs and book a first visit without having to talk to anybody.",
    features: [
      ["Memberships with prices", "One month, three months, a year, and what each includes. Joining fee included, so there is no surprise at the counter."],
      ["A trial visit", "One button: pick a day, leave a number, come and train. It is the easiest yes a new member can give."],
      ["Trainers", "Who they are, what they are certified in and when they are on the floor."],
      ["Class times", "A timetable that reads properly on a phone, not a photo of a printed sheet. You can change it yourself if you want to."],
      ["Your real floor", "Your own racks, your own mirrors, your own changing rooms. Stock photos of someone else’s gym do more harm than none."],
    ],
    questions: [
      ["Can members renew online?", "Yes. Online payment is an extra with a fixed quote. Many gyms start with the website and add renewals later."],
      ["Do we need an app for our members?", "Perhaps, if most of them train several times a week and you want bookings and entry on the phone. Start with the website; it helps you find out."],
      ["Who changes the timetable?", "You, or us. We will agree on that in the call before we build it."],
      ["We already have Instagram. Why a website?", "Keep Instagram. It shows the mood; it is poor at prices, timings and directions, and people without an account cannot see much of it."],
    ],
    kind: "gym",
  },
  {
    slug: "salons",
    plural: "Salons",
    title: "Websites for salons",
    service: "Salon website design",
    lead: "“What do you charge, are you open now and is there a slot at five?” Answer all three on one page, and let them book on WhatsApp.",
    description: "Websites for salons: a clear price list, booking on WhatsApp, a gallery of your own work and opening hours.",
    picture: "trade-salon",
    pictureAlt: "A phone showing Copper Comb Salon: open till 20:00, a price list, a Book on WhatsApp button and three pictures of haircuts.",
    problem: "Your price list is a photo from last year.",
    problemMore:
      "It is somewhere in your highlights, half of it has changed, and people have to pinch to read it. So they message, you answer between two clients, and by then they have gone somewhere else. A price list that is always current saves both of you the messages.",
    features: [
      ["A price list people can read", "By service, with “from” prices where the length or the stylist changes it. Easy to update when a price changes."],
      ["Book on WhatsApp", "One tap opens a chat with the service already written in the message, so you only have to answer with a time."],
      ["Your own work", "A gallery of cuts, colour and bridal work you really did, with each client’s permission."],
      ["Opening hours that are right", "Including the weekly holiday and the late days, and a line at the top that says whether you are open now."],
      ["Who does what", "Your stylists and what each is best at, so a regular can ask for the same hands again."],
    ],
    questions: [
      ["We get all our bookings on WhatsApp. Is that a problem?", "Not at all. We build around it. The website brings the person to your chat with the service already chosen."],
      ["Our prices change often. Is that expensive?", "We will agree on the call whether you change them yourself or send them to us."],
      ["Can we sell products as well?", "Yes. A small shop with online payment is an extra with a fixed quote."],
      ["Can people see which times are free?", "That needs a booking calendar, which is a custom feature. If WhatsApp works for you today, begin with that."],
    ],
    kind: "salon",
  },
];

export const industryBySlug = (slug: string) => industries.find((industry) => industry.slug === slug);
