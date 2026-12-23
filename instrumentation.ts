export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { backendOn, env } = await import("./lib/server/env");
  if (backendOn()) {
    env();
  } else if (process.env.NODE_ENV === "production") {
    console.warn("DATABASE_URL is not set: enquiries go through the visitor's email app, and booking and admin are off.");
  }
}
