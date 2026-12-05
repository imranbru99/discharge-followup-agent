import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { listEnabled } from "@/lib/settings";

export function parseProgressPayload(payload: string) {
  let parsed: { dischargeId?: string };
  try {
    parsed = JSON.parse(payload) as { dischargeId?: string };
  } catch {
    throw new Error("DISCHARGE_PROGRESS payload is not valid JSON.");
  }
  if (!parsed.dischargeId) throw new Error("DISCHARGE_PROGRESS needs a dischargeId.");
  return { dischargeId: parsed.dischargeId };
}

async function scoreDischarge(dischargeId: string, actorId: string | null) {
  const enabled = await listEnabled();
  const discharge = await prisma.discharge.findUnique({
    where: { id: dischargeId },
    include: { items: true, patient: true },
  });
  if (!discharge) throw new Error("That discharge is no longer on this install.");

  const live = itemFraction(discharge.items);
  if (!enabled) {
    return `listEnabled is off. Stored score left at ${discharge.scoredDone} / ${discharge.scoredTotal}. Live items are ${live.label}.`;
  }

  const changed =
    discharge.scoredDone !== live.done || discharge.scoredTotal !== live.total || !discharge.scoredAt;
  await prisma.discharge.update({
    where: { id: discharge.id },
    data: { scoredDone: live.done, scoredTotal: live.total, scoredAt: new Date() },
  });

  if (changed && discharge.patient.notifyOnProgress) {
    await prisma.notification.create({
      data: {
        userId: discharge.patientId,
        title: "Stored discharge progress",
        body: `The stored score for ${discharge.wardName} is ${live.label}.`,
      },
    });
  }

  await writeAudit(actorId, "progress.store", "Discharge", discharge.id, `${discharge.wardName}: ${live.label}.`);
  return live.label;
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "DISCHARGE_PROGRESS") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseProgressPayload(payload);
  return scoreDischarge(parsed.dischargeId, actorId);
}

export async function enqueueDischargeProgress(dischargeId: string, createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "DISCHARGE_PROGRESS", status: "pending" },
    select: { id: true, payload: true },
  });
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { dischargeId?: string };
      return parsed.dischargeId === dischargeId;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "DISCHARGE_PROGRESS",
      payload: JSON.stringify({ dischargeId }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
