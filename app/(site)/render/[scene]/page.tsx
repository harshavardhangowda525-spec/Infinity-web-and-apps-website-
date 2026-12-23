import { notFound } from "next/navigation";
import { RenderStage } from "@/components/scene/RenderStage";

export const metadata = { robots: { index: false } };

const scenes = ["hero", "make", "shape", "contact", "apps", "web-apps", "phone", "knot"] as const;

/** Development only: shows one scene at a fixed size for the render scripts. */
export default async function RenderPage({ params }: { params: Promise<{ scene: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { scene: asked } = await params;
  const known = scenes.find((name) => name === asked);
  if (!known) notFound();
  return <RenderStage scene={known} />;
}
