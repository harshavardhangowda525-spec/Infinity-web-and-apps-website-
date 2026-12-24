import type { Metadata } from "next";

export const homeTitle = "Infinity Web and Apps: websites and apps for Bengaluru businesses";

/** How a page looks when its link is sent to someone. `picture` names a card in content/share.ts. */
export function sharing({ title, description, picture, path = "/" }: { title: string; description: string; picture: string; path?: string }): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      siteName: "Infinity Web and Apps",
      locale: "en_IN",
      url: path,
      title,
      description,
      images: [{ url: `/og/${picture}.jpg`, width: 1200, height: 630, type: "image/jpeg", alt: title }],
    },
    twitter: { card: "summary_large_image" },
  };
}

type Page = { path: string; title: string; description: string; picture?: string };

/** Everything a page says about itself outside the page. "/for/gyms" uses the card "for-gyms". */
export function pageMetadata({ path, title, description, picture = path.slice(1).replaceAll("/", "-") }: Page): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...sharing({ title: `${title} | Infinity Web and Apps`, description, picture, path }),
  };
}
