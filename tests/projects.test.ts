import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { builtProjects, projectsToShow, type BuiltProject } from "@/content/projects";

describe("client projects", () => {
  const [first, second] = builtProjects as [BuiltProject, BuiltProject];
  const all = [{ ...first, permission: true }, { ...second, permission: false }];

  it("shows the public only what the client agreed to", () => {
    expect(projectsToShow({ NODE_ENV: "production", VERCEL_ENV: "production" }, all).map(({ slug }) => slug)).toEqual([first.slug]);
    expect(projectsToShow({ NODE_ENV: "production" }, all)).toHaveLength(1);
  });

  it("shows everything on a preview", () => {
    expect(projectsToShow({ NODE_ENV: "production", VERCEL_ENV: "preview" }, all)).toHaveLength(2);
  });

  it("has every picture in both formats", () => {
    const names = builtProjects.flatMap(({ page, phone, more }) => [
      ...[page, phone].flatMap(({ src, heights }) => heights.map((_, i) => `${src}-${i}`)),
      ...more.flatMap(({ src }) => [src, `${src}-small`]),
    ]);
    for (const name of names) for (const type of ["avif", "webp"]) expect(existsSync(`public${name}.${type}`), name).toBe(true);
  });
});
