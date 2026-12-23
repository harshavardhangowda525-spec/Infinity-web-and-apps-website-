import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { account, session, twoFactor, user } from "@/db/schema";
import { auth } from "./auth";

/**
 * Makes the one admin account, or gives it a new password. Either way every
 * device is signed out and two-factor has to be set up again. Only reachable
 * from the command line, by someone who already has the database address.
 */
export async function setOwner(email: string, password: string, name: string): Promise<"made" | "reset"> {
  const context = await auth().$context;
  const { minPasswordLength, maxPasswordLength } = context.password.config;
  if (password.length < minPasswordLength || password.length > maxPasswordLength) throw new Error(`The password needs at least ${minPasswordLength} characters.`);
  const address = email.trim().toLowerCase();
  const hash = await context.password.hash(password);
  return db().transaction(async (tx) => {
    const owners = await tx.select().from(user).where(eq(user.role, "owner"));
    const existing = owners.find((one) => one.email === address);
    if (owners.length > 0 && !existing) throw new Error("There is already an owner with another email address. There can only be one.");
    if (!existing) {
      const id = randomUUID();
      await tx.insert(user).values({ id, name, email: address, emailVerified: true, role: "owner" });
      await tx.insert(account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash });
      return "made";
    }
    await tx.update(account).set({ password: hash, updatedAt: new Date() }).where(eq(account.userId, existing.id));
    await tx.update(user).set({ twoFactorEnabled: false }).where(eq(user.id, existing.id));
    await tx.delete(twoFactor).where(eq(twoFactor.userId, existing.id));
    await tx.delete(session).where(eq(session.userId, existing.id));
    return "reset";
  });
}
