import { redirect } from "next/navigation";
import { getCurrentAuth } from "@/lib/current-auth";

export async function requireDashboardUser() {
  const { credentials, profile } = await getCurrentAuth();

  if (!credentials || !profile) {
    redirect("/login");
  }

  if (profile.passwordSetupRequired) {
    redirect("/dashboard/account/password");
  }

  return { credentials, profile };
}
