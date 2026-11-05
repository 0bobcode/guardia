"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { RegistrationResponseJSON } from "@simplewebauthn/types";
import { requireActionUser } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { nextPublishedVersion, DEFAULT_VERSION } from "@/lib/osVersion";
import { changeUserPassword } from "@/lib/changePassword";
import { buildRegistrationOptions, verifyAndStoreRegistration, removeCredential } from "@/lib/webauthn";

// Publishes a new approved Guardia OS release for the whole district — the
// ceiling parents see and can install up to from TrustEd. One-click bump
// (minor version), not a free-text field, so it can't drift into a bad or
// unparseable value the way the old plain-integer version did.
export async function publishOsUpdateAction() {
  const session = await requireActionUser("DISTRICT_ADMIN");
  const districtId = session.user.districtId!;

  const district = await prisma.district.findUnique({ where: { id: districtId }, select: { osVersion: true } });
  const next = nextPublishedVersion(district?.osVersion ?? DEFAULT_VERSION);

  await prisma.district.update({ where: { id: districtId }, data: { osVersion: next } });

  revalidatePath("/guardrail/settings");
  redirect("/guardrail/settings?published=1");
}

export async function changePasswordAction(formData: FormData) {
  const session = await requireActionUser("DISTRICT_ADMIN");

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (newPassword !== confirmPassword) redirect("/guardrail/settings?error=pwmismatch");

  const result = await changeUserPassword(session.user.id, currentPassword, newPassword);
  if (!result.ok) redirect(`/guardrail/settings?error=${result.code}`);

  revalidatePath("/guardrail/settings");
  redirect("/guardrail/settings?pwsaved=1");
}

export async function startPasskeyRegistrationAction() {
  const session = await requireActionUser("DISTRICT_ADMIN");
  return buildRegistrationOptions(session.user.id);
}

export async function verifyPasskeyRegistrationAction(args: {
  response: RegistrationResponseJSON;
  challengeToken: string;
  deviceLabel: string | null;
}) {
  const session = await requireActionUser("DISTRICT_ADMIN");
  const result = await verifyAndStoreRegistration(session.user.id, args.response, args.challengeToken, args.deviceLabel);
  if (result.ok) revalidatePath("/guardrail/settings");
  return result;
}

export async function removePasskeyAction(formData: FormData) {
  const session = await requireActionUser("DISTRICT_ADMIN");
  const credentialId = String(formData.get("credentialId"));
  await removeCredential(session.user.id, credentialId);
  revalidatePath("/guardrail/settings");
  redirect("/guardrail/settings?pkremoved=1");
}
