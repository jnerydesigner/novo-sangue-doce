import { redirect } from "next/navigation";
import { getCurrentAuth } from "@/lib/current-auth";

export async function requireAdmin() {
  const { credentials, profile } = await getCurrentAuth();

  if (!credentials || !profile) {
    redirect("/login");
  }

  if (profile.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return {
    credentials,
    profile,
  };
}
