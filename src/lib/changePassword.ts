import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export type ChangePasswordErrorCode = "pwsso" | "pwwrong" | "pwshort";

// Short codes, not free text — matches this codebase's existing convention
// (see the ERRORS maps in each Settings page) of keeping user-facing copy
// at the page layer and short stable codes everywhere else.
export type ChangePasswordResult = { ok: true } | { ok: false; code: ChangePasswordErrorCode };

/** Changes a logged-in user's own password. Shared by all three dashboards'
 *  Settings actions (trusted/guardrail/edusafe) — same bcrypt convention as
 *  src/app/reset-password/actions.ts (cost factor 10). */
export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<ChangePasswordResult> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user?.passwordHash) return { ok: false, code: "pwsso" };

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return { ok: false, code: "pwwrong" };

  if (newPassword.length < 8) return { ok: false, code: "pwshort" };

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  return { ok: true };
}
