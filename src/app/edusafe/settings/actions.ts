"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";
import type { RegistrationResponseJSON } from "@simplewebauthn/types";
import { prisma } from "@/lib/db";
import { requireActionUser } from "@/lib/requireSession";
import { changeUserPassword } from "@/lib/changePassword";
import { buildRegistrationOptions, verifyAndStoreRegistration, removeCredential } from "@/lib/webauthn";

export async function regenerateApiKeyAction() {
  const session = await requireActionUser("VENDOR");
  const vendorId = session.user.vendorId!;

  await prisma.vendor.update({ where: { id: vendorId }, data: { apiKey: randomUUID() } });

  revalidatePath("/edusafe/settings");
  redirect("/edusafe/settings?regenerated=1");
}

export async function changePasswordAction(formData: FormData) {
  const session = await requireActionUser("VENDOR");

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (newPassword !== confirmPassword) redirect("/edusafe/settings?error=pwmismatch");

  const result = await changeUserPassword(session.user.id, currentPassword, newPassword);
  if (!result.ok) redirect(`/edusafe/settings?error=${result.code}`);

  revalidatePath("/edusafe/settings");
  redirect("/edusafe/settings?pwsaved=1");
}

export async function startPasskeyRegistrationAction() {
  const session = await requireActionUser("VENDOR");
  return buildRegistrationOptions(session.user.id);
}

export async function verifyPasskeyRegistrationAction(args: {
  response: RegistrationResponseJSON;
  challengeToken: string;
  deviceLabel: string | null;
}) {
  const session = await requireActionUser("VENDOR");
  const result = await verifyAndStoreRegistration(session.user.id, args.response, args.challengeToken, args.deviceLabel);
  if (result.ok) revalidatePath("/edusafe/settings");
  return result;
}

export async function removePasskeyAction(formData: FormData) {
  const session = await requireActionUser("VENDOR");
  const credentialId = String(formData.get("credentialId"));
  await removeCredential(session.user.id, credentialId);
  revalidatePath("/edusafe/settings");
  redirect("/edusafe/settings?pkremoved=1");
}
