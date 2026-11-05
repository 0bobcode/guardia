import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/requireSession";

export default async function DashboardDispatch() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  redirect(ROLE_HOME[session.user.role]);
}
