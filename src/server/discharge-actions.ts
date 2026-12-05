"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canMarkDischarge, canViewDischarge, canWriteAllDischarges } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { writeAudit } from "@/lib/audit";
import { isoDate, parseDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueueDischargeProgress } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { cleanText, parseDischargeFields, parseItemFields, questionLines } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function refresh(dischargeId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/discharges");
  revalidatePath(`/discharges/${dischargeId}`);
  revalidatePath("/items");
  revalidatePath("/notes");
  revalidatePath("/progress");
  revalidatePath("/questions");
  revalidatePath("/follow-ups");
  revalidatePath("/pharmacy-pickup");
}

function safeBack(value: FormDataEntryValue | null, fallback: string) {
  const back = String(value || "");
  if (back.startsWith("/") && !back.startsWith("//") && !back.includes("\\")) return back;
  return fallback;
}

export async function toggleItem(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("itemId"), 80);
  const item = await prisma.item.findUnique({ where: { id }, include: { discharge: true } });
  if (!item || !canMarkDischarge(user, item.discharge.patientId)) redirect("/forbidden");
  if (item.discharge.status !== "open") redirect(`/discharges/${item.dischargeId}?error=closed`);

  const done = !item.done;
  await prisma.item.update({
    where: { id },
    data: { done, doneAt: done ? new Date() : null },
  });
  await writeAudit(user.id, done ? "item.done" : "item.reopen", "Item", id, `${item.label}.`);
  refresh(item.dischargeId);
  redirect(safeBack(formData.get("back"), `/discharges/${item.dischargeId}`));
}

export async function saveItemNote(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("itemId"), 80);
  const itemNote = cleanText(formData.get("itemNote"), 500);
  const item = await prisma.item.findUnique({ where: { id }, include: { discharge: true } });
  if (!item || !canMarkDischarge(user, item.discharge.patientId)) redirect("/forbidden");
  if (item.discharge.status !== "open") redirect(`/discharges/${item.dischargeId}?error=closed`);

  await prisma.item.update({ where: { id }, data: { itemNote } });
  await writeAudit(user.id, "item.note", "Item", id, itemNote.slice(0, 180));
  refresh(item.dischargeId);
  redirect(`/items/${id}`);
}

export async function saveNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = cleanText(formData.get("id"), 80);
  const dischargeId = cleanText(formData.get("dischargeId"), 80);
  const body = cleanText(formData.get("body"), 2000);
  const discharge = await prisma.discharge.findUnique({ where: { id: dischargeId } });
  if (!discharge || !canMarkDischarge(user, discharge.patientId)) {
    return { error: "That discharge is not open to you." };
  }
  if (discharge.status !== "open") return { error: "This discharge is closed. Notes stay as they were." };
  if (body.length < 2) return { error: "Write the note." };

  const alert = watchWords(body);
  if (id) {
    const existing = await prisma.note.findUnique({ where: { id } });
    if (!existing || existing.dischargeId !== discharge.id) return { error: "That note was not found." };
    if (existing.authorId !== user.id && !canWriteAllDischarges(user)) return { error: "You can edit your own notes." };
    await prisma.note.update({ where: { id }, data: { body, alert } });
    await writeAudit(user.id, "note.update", "Note", id, discharge.wardName);
    refresh(discharge.id);
    redirect(`/notes/${id}`);
  }

  const note = await prisma.note.create({
    data: { dischargeId: discharge.id, authorId: user.id, body, alert },
  });
  if (alert) {
    await prisma.notification.create({
      data: {
        userId: discharge.patientId,
        title: "Discharge note",
        body: "contact your clinic or emergency services.",
      },
    });
  }
  await writeAudit(user.id, "note.create", "Note", note.id, discharge.wardName);
  refresh(discharge.id);
  redirect(`/notes/${note.id}`);
}

export async function deleteNote(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("id"), 80);
  const note = await prisma.note.findUnique({ where: { id }, include: { discharge: true } });
  if (!note || !canViewDischarge(user, note.discharge.patientId)) redirect("/forbidden");
  if (note.authorId !== user.id && !canWriteAllDischarges(user)) redirect("/forbidden");
  await prisma.note.delete({ where: { id } });
  await writeAudit(user.id, "note.delete", "Note", id, "Removed a discharge note.");
  refresh(note.dischargeId);
  redirect("/notes?saved=deleted");
}

export async function saveDischarge(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePermission("discharges.write.all");
  const parsed = parseDischargeFields(formData);
  if (!parsed.ok) return parsed;
  const patientId = parsed.data.patientId || user.id;
  const patient = await prisma.user.findFirst({ where: { id: patientId, active: true } });
  if (!patient) return { error: "Choose an active account for this discharge." };

  const followDetail = isoDate(parsed.data.followUpOn);
  const pharmacyDetail = parsed.data.pharmacyPickup ? "yes" : "no";
  const discharge = await prisma.discharge.create({
    data: {
      patientId: patient.id,
      enteredById: user.id,
      wardName: parsed.data.wardName,
      clinicName: parsed.data.clinicName,
      dischargedOn: parsed.data.dischargedOn,
      followUpOn: parsed.data.followUpOn,
      pharmacyPickup: parsed.data.pharmacyPickup,
      status: "open",
      items: {
        create: [
          { kind: "follow_up", label: "Follow-up date", detail: followDetail, sortOrder: 0 },
          { kind: "pharmacy", label: "Pharmacy pickup", detail: pharmacyDetail, sortOrder: 1 },
          ...parsed.data.questions.map((question, index) => ({
            kind: "question",
            label: "Question for the next visit",
            detail: question,
            sortOrder: 2 + index,
          })),
        ],
      },
    },
  });
  await writeAudit(user.id, "discharge.create", "Discharge", discharge.id, `${discharge.wardName} for ${patient.email}.`);
  refresh(discharge.id);
  redirect(`/discharges/${discharge.id}?saved=1`);
}

export async function updateDischarge(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePermission("discharges.write.all");
  const id = cleanText(formData.get("id"), 80);
  const parsed = parseDischargeFields(formData);
  if (!parsed.ok) return parsed;
  const discharge = await prisma.discharge.findUnique({ where: { id } });
  if (!discharge) return { error: "That discharge was not found." };

  const followDetail = isoDate(parsed.data.followUpOn);
  const pharmacyDetail = parsed.data.pharmacyPickup ? "yes" : "no";
  await prisma.discharge.update({
    where: { id },
    data: {
      wardName: parsed.data.wardName,
      clinicName: parsed.data.clinicName,
      dischargedOn: parsed.data.dischargedOn,
      followUpOn: parsed.data.followUpOn,
      pharmacyPickup: parsed.data.pharmacyPickup,
      status: parsed.data.status,
    },
  });
  await prisma.item.updateMany({
    where: { dischargeId: id, kind: "follow_up" },
    data: { detail: followDetail },
  });
  await prisma.item.updateMany({
    where: { dischargeId: id, kind: "pharmacy" },
    data: { detail: pharmacyDetail },
  });
  await writeAudit(user.id, "discharge.update", "Discharge", id, parsed.data.wardName);
  refresh(id);
  redirect(`/discharges/${id}?saved=1`);
}

export async function addQuestions(formData: FormData) {
  const user = await requireUser();
  const dischargeId = cleanText(formData.get("dischargeId"), 80);
  const discharge = await prisma.discharge.findUnique({ where: { id: dischargeId } });
  if (!discharge || !canMarkDischarge(user, discharge.patientId)) redirect("/forbidden");
  if (discharge.status !== "open") redirect(`/discharges/${dischargeId}?error=closed`);
  const lines = questionLines(formData.get("questions"));
  if (!lines.length) redirect(`/discharges/${dischargeId}?error=question`);
  const count = await prisma.item.count({ where: { dischargeId } });
  await prisma.item.createMany({
    data: lines.map((detail, index) => ({
      dischargeId,
      kind: "question",
      label: "Question for the next visit",
      detail,
      sortOrder: count + index,
    })),
  });
  await writeAudit(user.id, "item.questions", "Discharge", dischargeId, `${lines.length} question lines.`);
  refresh(dischargeId);
  redirect(`/questions?saved=1`);
}

export async function addItem(formData: FormData) {
  const user = await requirePermission("discharges.write.all");
  const dischargeId = cleanText(formData.get("dischargeId"), 80);
  const discharge = await prisma.discharge.findUnique({ where: { id: dischargeId } });
  if (!discharge) redirect("/discharges");
  const parsed = parseItemFields(formData);
  if (!parsed.ok) redirect(`/discharges/${dischargeId}?error=item`);
  const count = await prisma.item.count({ where: { dischargeId } });
  await prisma.item.create({
    data: {
      dischargeId,
      kind: parsed.data.kind,
      label: parsed.data.label,
      detail: parsed.data.detail,
      sortOrder: count,
    },
  });
  if (parsed.data.kind === "pharmacy") {
    await prisma.discharge.update({
      where: { id: dischargeId },
      data: { pharmacyPickup: parsed.data.detail === "yes" },
    });
  }
  if (parsed.data.kind === "follow_up") {
    const date = parseDay(parsed.data.detail);
    if (date) await prisma.discharge.update({ where: { id: dischargeId }, data: { followUpOn: date } });
  }
  await writeAudit(user.id, "item.create", "Discharge", dischargeId, parsed.data.label);
  refresh(dischargeId);
  redirect(`/discharges/${dischargeId}?saved=item`);
}

export async function updateItem(formData: FormData) {
  const user = await requirePermission("discharges.write.all");
  const id = cleanText(formData.get("itemId"), 80);
  const item = await prisma.item.findUnique({ where: { id }, include: { discharge: true } });
  if (!item) redirect("/items");
  const parsed = parseItemFields(formData);
  if (!parsed.ok) redirect(`/items/${id}?error=label`);
  await prisma.item.update({
    where: { id },
    data: { label: parsed.data.label, kind: parsed.data.kind, detail: parsed.data.detail },
  });
  await writeAudit(user.id, "item.update", "Item", id, parsed.data.label);
  refresh(item.dischargeId);
  redirect(`/items/${id}?saved=1`);
}

export async function deleteItem(formData: FormData) {
  const user = await requirePermission("discharges.write.all");
  const id = cleanText(formData.get("itemId"), 80);
  const item = await prisma.item.findUnique({ where: { id } });
  if (!item) redirect("/items");
  const remaining = await prisma.item.count({ where: { dischargeId: item.dischargeId, NOT: { id } } });
  if (remaining < 1) redirect(`/items/${id}?error=last`);
  await prisma.item.delete({ where: { id } });
  await writeAudit(user.id, "item.delete", "Item", id, item.label);
  refresh(item.dischargeId);
  redirect(`/discharges/${item.dischargeId}?saved=removed`);
}

export async function enqueueDischargeScore(formData: FormData) {
  const user = await requirePermission("jobs.process");
  const dischargeId = cleanText(formData.get("dischargeId"), 80);
  const discharge = await prisma.discharge.findUnique({ where: { id: dischargeId } });
  if (!discharge) redirect("/admin/jobs?error=missing");
  const job = await enqueueDischargeProgress(discharge.id, user.id);
  await writeAudit(
    user.id,
    "job.enqueue",
    "Discharge",
    discharge.id,
    job ? "Queued DISCHARGE_PROGRESS." : "A pending score job already exists.",
  );
  redirect(job ? `/admin/jobs/${job.id}` : "/admin/jobs?error=duplicate");
}
