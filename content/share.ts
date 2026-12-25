import { industries } from "./industries";

export type ShareCard = {
  title: string;
  /** Under the title. {price} becomes the price of a standard website. */
  line: string;
  /** A file in assets/share, made by `npm run render:share`. */
  picture: string;
  /** Said beside a picture of an invented business. */
  sample?: true;
};

const card = (title: string, line: string, picture: string, sample?: true): ShareCard => ({ title, line, picture, sample });

/** The pictures people see when a link is sent on WhatsApp or anywhere else. */
export const shareCards: Record<string, ShareCard> = {
  home: card("A website people remember", "Websites and apps, made in Bengaluru", "loop"),
  websites: card("Websites that bring people to your door", "A complete business website: {price}", "browser", true),
  "online-shops": card("Online shops for small businesses", "Catalogue, basket, payment", "browser", true),
  guides: card("Before you spend money on a website", "Plain answers for business owners", "loop"),
  apps: card("One app for iPhone and Android", "Bookings, orders and memberships", "phone", true),
  "web-apps": card("The register, the spreadsheet, the groups. Now one screen.", "Web apps and dashboards", "desk", true),
  automations: card("Hand over the work you repeat every day", "AI automations for businesses", "loop"),
  pricing: card("One price, agreed before we start", "Business website: {price}", "loop"),
  about: card("You talk to the person who builds it", "Harshavardhan Gowda, Bengaluru", "loop"),
  contact: card("Tell us about your business", "We reply within one working day", "loop"),
  book: card("Book a call", "20 minutes, when it suits you", "loop"),
  work: card("Our work", "Websites and software for real businesses", "knot"),
  privacy: card("Your details, and what we do with them", "Privacy", "knot"),
  terms: card("Terms, in plain words", "Terms", "knot"),
  ...Object.fromEntries(industries.map(({ slug, title, picture }) => [`for-${slug}`, card(title, "Complete, for {price}", picture, true)])),
};
