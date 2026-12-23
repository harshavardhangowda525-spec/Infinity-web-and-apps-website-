import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { backendOn } from "./env";

/** Who is signed in, looked up once per request. Never trusted from a cookie alone. */
export const visitor = cache(async () => {
  if (!backendOn()) return null;
  const found = await auth().api.getSession({ headers: await headers() });
  return found?.user ?? null;
});

/** The signed-in owner with two-factor switched on, or null. */
export async function owner() {
  const user = await visitor();
  return user?.role === "owner" && user.twoFactorEnabled ? user : null;
}

/** Sends everyone else to sign in, or to finish setting up two-factor. */
export async function requireOwner() {
  const user = await owner();
  if (user) return user;
  redirect((await visitor())?.role === "owner" ? "/admin/two-factor" : "/admin/sign-in");
}

/**
 * Wraps a function so that it cannot run for anyone but the owner. Every
 * function that reads or changes admin data is made with this.
 */
export function ownerOnly<A extends unknown[], R>(work: (...args: A) => Promise<R>) {
  return async (...args: A): Promise<R> => {
    await requireOwner();
    return work(...args);
  };
}
