import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/server/auth";
import { backendOn } from "@/lib/server/env";

const handle = (method: "GET" | "POST") => (request: Request) =>
  backendOn() ? toNextJsHandler(auth())[method](request) : new Response("Not found", { status: 404 });

export const GET = handle("GET");
export const POST = handle("POST");
