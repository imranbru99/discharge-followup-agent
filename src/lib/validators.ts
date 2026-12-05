import { parseDay } from "@/lib/dates";
import { isItemKind } from "@/lib/kinds";

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | string | null | undefined) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}

export function questionLines(value: FormDataEntryValue | null) {
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim().slice(0, 240))
    .filter((line) => line.length > 0)
    .slice(0, 12);
}

export function parseDischargeFields(formData: FormData) {
  const wardName = cleanText(formData.get("wardName"), 120);
  const clinicName = cleanText(formData.get("clinicName"), 120);
  const dischargedOn = parseDay(String(formData.get("dischargedOn") || ""));
  const followUpOn = parseDay(String(formData.get("followUpOn") || ""));
  const pharmacyRaw = String(formData.get("pharmacyPickup") || "");
  const patientId = cleanText(formData.get("patientId"), 80);
  const status = String(formData.get("status") || "open") === "closed" ? "closed" : "open";
  const questions = questionLines(formData.get("questions"));
  if (wardName.length < 2) return { ok: false as const, error: "Enter the ward name the clinic uses." };
  if (clinicName.length < 2) return { ok: false as const, error: "Enter the clinic name." };
  if (!dischargedOn) return { ok: false as const, error: "Enter the date the person left the ward." };
  if (!followUpOn) return { ok: false as const, error: "Enter the follow-up date the clinic already set." };
  if (pharmacyRaw !== "yes" && pharmacyRaw !== "no") {
    return { ok: false as const, error: "Choose pharmacy pickup yes or no." };
  }
  return {
    ok: true as const,
    data: {
      wardName,
      clinicName,
      dischargedOn,
      followUpOn,
      pharmacyPickup: pharmacyRaw === "yes",
      patientId,
      status,
      questions,
    },
  };
}

export function parseItemFields(formData: FormData) {
  const kind = String(formData.get("kind") || "");
  const label = cleanText(formData.get("label"), 80);
  const detailRaw = cleanText(formData.get("detail"), 240);
  if (!isItemKind(kind)) return { ok: false as const, error: "Choose a checklist line." };
  if (label.length < 2) return { ok: false as const, error: "Enter the short label the clinic uses." };
  if (kind === "follow_up" && !parseDay(detailRaw)) {
    return { ok: false as const, error: "Enter the follow-up date as YYYY-MM-DD." };
  }
  if (kind === "pharmacy" && detailRaw !== "yes" && detailRaw !== "no") {
    return { ok: false as const, error: "Pharmacy pickup is yes or no." };
  }
  if (kind === "question" && detailRaw.length < 2) {
    return { ok: false as const, error: "Write the question for the next visit." };
  }
  return { ok: true as const, data: { kind, label, detail: detailRaw } };
}
