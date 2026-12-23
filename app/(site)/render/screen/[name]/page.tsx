import { notFound } from "next/navigation";
import { appScreens } from "@/components/scene/AppScreens";
import { deskScreens } from "@/components/scene/DeskScreens";
import { industryScreens } from "@/components/scene/IndustryScreens";
import { sampleScreens } from "@/components/scene/SampleScreens";

const screens: Record<string, React.ReactNode> = { ...sampleScreens, ...appScreens, ...industryScreens, ...deskScreens };

export const metadata = { robots: { index: false } };

/** Development only: one sample screen, ready to be photographed for the ribbon. */
export default async function ScreenPage({ params }: { params: Promise<{ name: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { name } = await params;
  if (!Object.hasOwn(screens, name)) notFound();
  return (
    <>
      <style>{"html, body, main { background: transparent !important } .site-header, footer, .thumb-bar, nextjs-portal { display: none !important }"}</style>
      {screens[name]}
    </>
  );
}
