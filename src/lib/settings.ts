import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function listEnabled() {
  return (await getSetting("listEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, clinicLabel] = await Promise.all([
    getSetting("companyName", "After the Ward"),
    getSetting("supportEmail", "desk@afterward.test"),
    getSetting("clinicLabel", "Harbor General"),
  ]);
  return { companyName, supportEmail, clinicLabel };
}
