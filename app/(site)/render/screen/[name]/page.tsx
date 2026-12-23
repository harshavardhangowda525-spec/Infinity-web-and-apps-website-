import { notFound } from "next/navigation";
import { sampleScreens } from "@/components/scene/SampleScreens";

export const metadata = { robots: { index: false } };

/** Development only: one sample screen, ready to be photographed for the ribbon. */
export default async function ScreenPage({ params }: { params: Promise<{ name: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { name } = await params;
  if (!Object.hasOwn(sampleScreens, name)) notFound();
  return (
    <>
      <style>{"html, body, main { background: transparent !important } .site-header, footer, .thumb-bar, nextjs-portal { display: none !important }"}</style>
      {sampleScreens[name as keyof typeof sampleScreens]}
    </>
  );
}
