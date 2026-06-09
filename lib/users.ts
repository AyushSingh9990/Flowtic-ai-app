import { currentUser } from "@clerk/nextjs/server";
import { eq, or } from "drizzle-orm";

import { db, users } from "@/db";

export async function syncCurrentUserToDatabase() {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    return null;
  }

  const email = clerkUser.primaryEmailAddress?.emailAddress;

  if (!email) {
    throw new Error("Cannot sync Clerk user without a primary email address.");
  }

  const name =
    clerkUser.fullName ||
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    null;

  const userValues = {
    clerkId: clerkUser.id,
    name,
    email,
    firstName: clerkUser.firstName,
    lastName: clerkUser.lastName,
    imageUrl: clerkUser.imageUrl,
    updatedAt: new Date(),
  };

  const [existingUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.clerkId, clerkUser.id), eq(users.email, email)))
    .limit(1);

  if (existingUser) {
    const [syncedUser] = await db
      .update(users)
      .set(userValues)
      .where(eq(users.id, existingUser.id))
      .returning();

    return syncedUser;
  }

  const [syncedUser] = await db.insert(users).values(userValues).returning();

  return syncedUser;
}
