import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EduSafeNav } from "@/components/EduSafeNav";
import { Avatar } from "@/components/Avatar";
import { ROLE_HOME } from "@/lib/requireSession";
import { logoutAction } from "../logout-action";

export default async function EduSafeLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "VENDOR") redirect(ROLE_HOME[session.user.role]);

  const vendor = await prisma.vendor.findUnique({ where: { id: session.user.vendorId ?? "" }, select: { name: true } });

  return (
    <div className="app-shell flex-1 min-h-screen">
      <header className="border-b border-app-border bg-app-bg/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 md:h-16 md:py-0 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-3 md:contents">
            <div className="flex items-center gap-2 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/edusafe-logo.png" alt="EduSafe" className="h-10 w-auto" />
              {vendor?.name && <span className="text-[10px] text-app-faint hidden sm:inline">· {vendor.name}</span>}
            </div>
            <div className="flex items-center gap-3 md:order-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-medium text-app-text leading-none">{session.user.name}</p>
              </div>
              <Avatar name={session.user.name} size={32} />
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-xs font-medium text-app-muted hover:text-app-text px-2 py-1 transition-colors"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
          <EduSafeNav />
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-0">{children}</main>
    </div>
  );
}
