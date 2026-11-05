import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { appBaseUrl, sendEmail } from "@/lib/email";

// Runs once a day (see vercel.json) and is the only thing standing between
// "the extension got removed" and the parent finding out weeks later. A
// device proves it's alive via pairedDevice()'s heartbeat write (hit every
// minute by the extension's screen-share poll, regardless of what the child
// is doing) or the ingest/usage heartbeat writes — see src/lib/screenShare.ts.
//
// 20h, not something tighter: a laptop that's just powered off overnight or
// over a weekend shouldn't look identical to a removed extension. A real
// removal still gets caught same day the cron runs.
const OFFLINE_THRESHOLD_MS = 20 * 60 * 60 * 1000;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (secret) {
    if (authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    console.error("[device-heartbeat] CRON_SECRET is not set — refusing to run unauthenticated in production");
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const cutoff = new Date(Date.now() - OFFLINE_THRESHOLD_MS);
  const candidates = await prisma.devicePairing.findMany({
    where: {
      pairedAt: { not: null },
      offlineAlertSentAt: null,
      OR: [{ lastSeenAt: { lt: cutoff } }, { lastSeenAt: null, pairedAt: { lt: cutoff } }],
    },
    include: { student: { include: { parent: { select: { email: true, name: true } } } } },
  });

  const base = appBaseUrl(null);
  let alerted = 0;

  for (const device of candidates) {
    const parent = device.student.parent;
    if (!parent?.email) continue;

    const since = device.lastSeenAt ?? device.pairedAt!;
    const deviceLabel = device.deviceName || "their paired device";
    const settingsLink = base ? `${base}/trusted/settings` : null;

    const sent = await sendEmail({
      to: parent.email,
      subject: `Guardia hasn't heard from ${device.student.name}'s device`,
      text: `Hi ${parent.name.split(" ")[0]},\n\nGuardia Companion on ${deviceLabel} (${device.student.name}) hasn't checked in since ${since.toLocaleString()}. This usually just means the device has been off or offline — but if it was removed, you'll want to reinstall it.${settingsLink ? `\n\nCheck its status: ${settingsLink}` : ""}`,
      html: `<p>Hi ${parent.name.split(" ")[0]},</p><p>Guardia Companion on ${deviceLabel} (${device.student.name}) hasn't checked in since ${since.toLocaleString()}. This usually just means the device has been off or offline — but if it was removed, you'll want to reinstall it.</p>${settingsLink ? `<p><a href="${settingsLink}">Check its status</a></p>` : ""}`,
    });

    if (sent) {
      alerted++;
      await prisma.devicePairing.update({ where: { id: device.id }, data: { offlineAlertSentAt: new Date() } });
    }
  }

  return NextResponse.json({ checked: candidates.length, alerted });
}
