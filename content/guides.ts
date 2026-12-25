export type Guide = {
  slug: string;
  /** The question as people type it. Also the heading of the page. */
  title: string;
  /** For the browser tab and search results, where the heading is too long. */
  searchTitle: string;
  description: string;
  lead: string;
  sections: { title: string; text: string[]; list?: string[] }[];
  next: [label: string, href: string][];
  /** The day the words last changed. */
  updated: string;
};

/**
 * Answers to what business owners look up before they hire anyone. {price}
 * becomes the price of a standard website. Only our own prices are stated:
 * nobody here checked what others charge. No guide promises a place on Google.
 */
export const guides: Guide[] = [
  {
    slug: "website-cost-bangalore",
    title: "How much does a website cost in Bangalore?",
    searchTitle: "How much does a website cost in Bangalore?",
    description: "What decides the price of a website in Bangalore, the yearly costs people forget, and what to ask before you pay. Ours is {price} for a standard business site.",
    lead: "With us, a standard business website is {price}. Elsewhere you will hear anything from a few thousand rupees to several lakhs, and both can be fair. Here is what makes the difference.",
    sections: [
      {
        title: "What you are paying for",
        text: ["Two websites can look alike in a photo and be very different work. These decide most of the price:"],
        list: [
          "Whether the design is made for you or is a ready template with your name on it",
          "How many different kinds of pages there are. Ten treatment pages built the same way are quicker than five that each look different",
          "Who writes the words and sorts the photos",
          "Whether people can pay, book or log in",
          "Whether it has to connect to something you already use, such as billing",
        ],
      },
      {
        title: "The costs that come every year",
        text: [
          "Every website has a name, like yourbusiness.in, which is renewed each year, and a place where it is kept, called hosting. Some quotes include the first year and say nothing about the second. Ask for both amounts in writing.",
          "An online shop also pays its payment company a small share of each sale.",
        ],
      },
      {
        title: "When a very cheap website is fine",
        text: ["If you only need a page with your address, hours and a WhatsApp button, a website builder and one free evening can be enough. It costs little, and you can replace it when you outgrow it."],
      },
      {
        title: "When it becomes expensive",
        text: ["A cheap site costs more later if you cannot take it with you. Before you pay anyone, us included, ask these:"],
        list: [
          "Is the name registered to me, with my email address?",
          "What do I pay in the second year?",
          "How many rounds of changes are included?",
          "Who changes a price or a photo after it goes live, and what does that cost?",
          "What happens to the site if we stop working together?",
        ],
      },
      {
        title: "What we charge",
        text: ["A standard business website is {price}. Online payments, a large product catalogue or something made only for you gets a fixed quote after one call, before any work starts."],
      },
    ],
    next: [["See our pricing", "/pricing"], ["See what a website includes", "/websites"]],
    updated: "2026-12-25",
  },
  {
    slug: "get-your-business-on-google",
    title: "How to get your business on Google",
    searchTitle: "How to get your business on Google Search and Maps",
    description: "Free steps that help a local business show up on Google Search and Maps: the Business Profile, reviews, your website, and what nobody can promise you.",
    lead: "Most of this is free and you can do it yourself. Begin with the profile on Google Maps, then make sure your website says the same things.",
    sections: [
      {
        title: "1. Claim your Google Business Profile",
        text: [
          "This is the box with your name, photos, hours and directions. It costs nothing. Search for your business on Google Maps. If it is there, claim it. If not, add it. Google will ask you to prove that the business is yours.",
          "If you visit customers and nobody comes to you, you can hide the address and name the areas you serve.",
        ],
      },
      {
        title: "2. Fill in all of it",
        text: ["Google says local results depend mainly on three things: how well you match the search, how far away you are, and how well known you are. You cannot move your shop, but you can be clear."],
        list: [
          "The most exact category there is: “Dental clinic”, not “Health”",
          "Your real name, as it is on the board outside, with no extra keywords",
          "Hours, including the weekly holiday",
          "Each service by name",
          "Photos of your own place, added now and then",
        ],
      },
      {
        title: "3. Ask real customers for reviews",
        text: ["Ask people who were happy, on the day, and send them the link on WhatsApp. Answer every review, the bad ones calmly. Never buy reviews or offer a discount for one: it is against Google’s rules, and your profile can suffer for it."],
      },
      {
        title: "4. Let your website answer the search",
        text: ["Someone types “knee pain physiotherapist JP Nagar”. A page about knee pain that names your area is a better answer than one page that lists everything. Give each main service its own page, in the words your customers use, and add the link to your profile."],
      },
      {
        title: "5. Use the same details everywhere",
        text: ["Name, address and phone number should be the same on your website, on Google, on Instagram and in any directory. Old numbers send people, and Google, the wrong way."],
      },
      {
        title: "What nobody can promise",
        text: ["The first position. Google does not sell it in the normal results, and it changes with the person, the place and the day. A new website often needs weeks or months before it shows up for busy searches. Be careful with anyone who guarantees it."],
      },
    ],
    next: [["See our business websites", "/websites"], ["Talk to us about yours", "/contact"]],
    updated: "2026-12-25",
  },
  {
    slug: "website-or-instagram",
    title: "Do you need a website if you have Instagram?",
    searchTitle: "Do you need a website if you have Instagram?",
    description: "What Instagram does well for a small business, what it cannot do, and how to tell whether a website is worth paying for yet.",
    lead: "Not always. If your customers find you by scrolling and book by message, Instagram may be enough for now. A website starts to matter when people search for what you do.",
    sections: [
      {
        title: "What Instagram does better",
        text: ["It shows the mood, the people and today’s work. It is free, you already know how to use it, and followers see you without looking for you. Keep it, whatever you decide."],
      },
      {
        title: "What a website does better",
        text: [],
        list: [
          "It can answer a search. Someone who types “gym in HSR Layout with price” is ready to choose",
          "Prices, hours and directions stay in one place and do not scroll away",
          "It works for people without an account",
          "It is yours. An account can be locked or copied, and its rules can change",
          "It can take a booking or a payment while you work",
        ],
      },
      {
        title: "Signs that it is time",
        text: ["If two or three of these are true, a website will probably save you work:"],
        list: [
          "You answer “price?” and “where are you?” many times a day",
          "Your price list is a photo in the highlights",
          "New customers say they looked you up first",
          "Others in your area come up on Google and you do not",
        ],
      },
      {
        title: "Use both",
        text: ["Put the website’s address in your bio. Put your best photos on the website. Let Instagram make people curious, and let the website answer what they ask next."],
      },
    ],
    next: [["See a homepage with your name on it", "/websites#try"], ["What it costs", "/guides/website-cost-bangalore"]],
    updated: "2026-12-25",
  },
  {
    slug: "choose-a-website-developer",
    title: "How to choose a website developer in Bangalore",
    searchTitle: "How to choose a website developer in Bangalore",
    description: "Freelancer or agency? Ten minutes of checks before you hire a website developer in Bangalore, the questions to ask, and the warning signs.",
    lead: "There are thousands of developers and agencies in this city, and their websites all say the same things. These checks take ten minutes and tell you more.",
    sections: [
      {
        title: "Freelancer, small studio or agency",
        text: [
          "With one person you talk to whoever does the work, and it often costs less. Ask what happens when they are ill or busy. An agency has more hands and can take on bigger jobs. Ask who will do yours, and whether you can speak to them.",
          "We are at the small end: the founder designs it, writes the code and answers the phone. For a project that needs a large team from the first day, an agency is the better choice.",
        ],
      },
      {
        title: "Open their work on your phone",
        text: ["Not the pictures of it: the real sites, on mobile data. Do they open quickly? Can you find the price and the phone number? Then ask one of those clients how the developer was after the payment."],
      },
      {
        title: "Ask before you pay",
        text: [],
        list: [
          "What exactly do I get for this price, in writing?",
          "In whose name are the domain and the hosting?",
          "What do I pay each year?",
          "Will I see the design before you build it?",
          "Who do I call when something breaks, and how fast do you answer?",
        ],
      },
      {
        title: "Warning signs",
        text: [],
        list: [
          "A guaranteed first place on Google",
          "No price until you have signed something",
          "The domain is registered in their name “to make it easier”",
          "Client work that you cannot open or check",
        ],
      },
    ],
    next: [["See our work", "/work"], ["Who builds your site", "/about"]],
    updated: "2026-12-25",
  },
];

export const guideBySlug = (slug: string) => guides.find((guide) => guide.slug === slug);
