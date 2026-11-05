"use server";

import { requireActionUser } from "@/lib/requireSession";
import { buildVendorBrief, type Brief } from "@/lib/askGuardia";

export async function askGuardiaForVendor(question: string): Promise<Brief> {
  const session = await requireActionUser("VENDOR");
  const vendorId = session.user.vendorId!;

  const q = question.trim().slice(0, 300);
  if (!q) throw new Error("Ask a question first");

  return buildVendorBrief(vendorId, q);
}
