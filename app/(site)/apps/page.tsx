import type { Metadata } from "next";
import Link from "next/link";
import { Closing, Daylight, Lines, Row } from "@/components/InnerPage";
import { AppsFilm } from "@/components/inner/AppsFilm";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/apps",
  title: "Mobile apps for iPhone and Android",
  description: "One app for iPhone and Android: bookings, orders and memberships. What the app stores ask for, what changes the cost, and when a website is the better choice.",
});

export default function Apps() {
  return (
    <>
      <Trail to={[["Mobile apps", "/apps"]]} />
      <AppsFilm />
      <Daylight>
        <h2 className="display max-w-[14ch] text-[clamp(2.1rem,6.2vw,5.4rem)]">You may not need an app</h2>
        <div className="mt-10 grid gap-x-10 gap-y-12 pb-16 md:mt-16 md:grid-cols-2 md:pb-28">
          <div>
            <h3 className="mb-4 text-xl font-bold">An app is worth it when</h3>
            <Lines
              items={[
                "The same people come back every week: members, regulars, students",
                "They do the same thing each time: book, order, check in",
                "You want to send them a reminder that they will really see",
                "It has to work with a poor signal, or use the camera or location",
              ]}
            />
          </div>
          <div>
            <h3 className="mb-4 text-xl font-bold">A website is better when</h3>
            <Lines
              items={[
                "Most people visit you once, after a search",
                "They want your price, your hours or your address",
                "You are still finding out what customers ask for",
                "You want to spend less and be found sooner",
              ]}
            />
            <Link href="/websites" className="link mt-4">
              See websites
            </Link>
          </div>
        </div>
        <Row title="What the app stores ask for">
          <p>Apple and Google both check an app before anyone can download it. This is what they want from you:</p>
          <Lines
            items={[
              "A developer account in the name of your business. Apple charges for it every year, Google once.",
              "A privacy policy that says which details the app collects and why.",
              "A way for people to delete their account, if they can make one.",
              "A working app with real content. An app that is only your website in a frame can be refused.",
              "Updates as phones change, or the app slowly stops working.",
            ]}
          />
          <p>Their review can take a few days and may come back with questions. We prepare all of it with you and answer them.</p>
        </Row>
        <Row title="What changes the cost">
          <Lines
            items={[
              "How many different things people can do in it",
              "Whether they sign in and have an account",
              "Payments inside the app",
              "Messages and reminders",
              "A screen for your staff to manage it all",
              "Connecting it to something you already use, like billing",
            ]}
          />
          <p>Every app is different, so you get a fixed quote after one call, before any work starts.</p>
          <Link href="/pricing" className="link">
            See pricing
          </Link>
        </Row>
      </Daylight>
      <Closing title="Not sure if you need one? Ask us." />
    </>
  );
}
