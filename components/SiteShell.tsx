import type { ReactNode } from "react";
import { navigation } from "@/content/site";
import { publicContent } from "@/lib/server/content";
import { ContactAction } from "./ContactAction";
import { Counting } from "./Counting";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SmoothScroll } from "./SmoothScroll";
import { ThumbBar } from "./ThumbBar";

/** What every public page stands in. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const { projects } = await publicContent();
  // Work is listed only once there is a real project to show.
  const pages = projects.length ? [...navigation.slice(0, 4), { href: "/work", label: "Work" }, ...navigation.slice(4)] : navigation;
  return (
    <>
      <a href="#main" className="button fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <Header navigation={pages} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <ThumbBar>
        <ContactAction className="button button-quiet px-3" />
      </ThumbBar>
      <SmoothScroll />
      {process.env.NEXT_PUBLIC_ANALYTICS === "vercel" && <Counting />}
    </>
  );
}
