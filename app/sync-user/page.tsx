import { redirect } from "next/navigation";

import { syncCurrentUserToDatabase } from "@/lib/users";

export default async function SyncUserPage() {
  const user = await syncCurrentUserToDatabase();

  if (!user) {
    redirect("/sign-in");
  }

  redirect("/");
}
