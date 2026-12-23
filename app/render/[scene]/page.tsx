import { notFound } from "next/navigation";
import { RenderStage } from "@/components/scene/RenderStage";

export const metadata = { robots: { index: false } };

/** Development only: shows one scene at a fixed size for the render scripts. */
export default async function RenderPage({ params }: { params: Promise<{ scene: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { scene } = await params;
  if (scene !== "loop") notFound();
  return <RenderStage />;
}
