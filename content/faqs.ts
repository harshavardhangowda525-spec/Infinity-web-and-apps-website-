import { confirmed, facts } from "./facts";

export type Faq = { question: string; answer: string; published: boolean };

/**
 * The questions on the home page as first written. `npm run db:migrate` copies
 * them into the database once; from then on they are edited in the admin.
 * {price} becomes the price of a standard website.
 */
export const homeFaqs: Faq[] = [
  {
    question: "How much does a website cost?",
    answer:
      "A standard business website is {price}. If you need online payments, a large catalogue or something custom, you get a fixed quote before we start.",
    published: true,
  },
  {
    question: "I don't have photos or text ready. Is that a problem?",
    answer:
      "No. Tell us about the business on the call and we'll help you put the words together. Good phone photos are enough to begin.",
    published: true,
  },
  {
    question: "Will it work on phones?",
    answer: "Yes. We design for the phone first, because that is where most of your customers will see it.",
    published: true,
  },
  {
    question: "Will I come up on Google?",
    answer: "We set the site up properly so Google can read it. Nobody can honestly promise you the first position.",
    published: true,
  },
  {
    question: "Can I change things later?",
    answer: "Yes. We'll agree on the call whether you want to edit it yourself or send changes to us.",
    published: true,
  },
  {
    question: "Do you work outside Bengaluru?",
    answer: "Yes, everything can be done over calls and WhatsApp.",
    published: confirmed(facts.outsideBengaluru) === true,
  },
];

/** Shown on /pricing until questions for that page are saved in the admin. */
export const pricingFaqs: Omit<Faq, "published">[] = [
  {
    question: "What if I ask for something extra halfway through?",
    answer: "We tell you what it would cost first. Nothing is added to the price until you have said yes.",
  },
  {
    question: "Can I start with a website and add a shop or an app later?",
    answer: "Yes. Begin with what you need now. The shop or the app gets its own fixed quote when you want it.",
  },
  {
    question: "Why is there no price here for an app or a dashboard?",
    answer:
      "Because the honest answer depends on what it has to do. One that takes bookings and one that takes payments, tracks deliveries and talks to your accounts are very different amounts of work. After one call you get a fixed quote, not a range.",
  },
];
