import type { ReactNode } from "react";
import { ContactAction } from "./ContactAction";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { RememberArrival } from "./RememberArrival";
import { SmoothScroll } from "./SmoothScroll";
import { ThumbBar } from "./ThumbBar";

/** What every public page stands in. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="button fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <ThumbBar>
        <ContactAction className="button button-quiet px-3" />
      </ThumbBar>
      <SmoothScroll />
      <RememberArrival />
    </>
  );
}
