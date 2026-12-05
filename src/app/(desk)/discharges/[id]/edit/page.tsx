import { notFound } from "next/navigation";
import { DischargeForm } from "@/components/forms";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit discharge" };

export default async function EditDischargePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("discharges.write.all");
  const { id } = await params;
  const row = await prisma.discharge.findUnique({ where: { id } });
  if (!row) notFound();
  return (
    <>
      <p className="kicker">Edit</p>
      <h1>{row.wardName}</h1>
      <p>Changing the follow-up date or pharmacy yes or no updates those checklist lines. Questions stay as they are.</p>
      <div className="panel">
        <DischargeForm
          people={[]}
          discharge={{
            id: row.id,
            patientId: row.patientId,
            wardName: row.wardName,
            clinicName: row.clinicName,
            dischargedOn: isoDate(row.dischargedOn),
            followUpOn: isoDate(row.followUpOn),
            pharmacyPickup: row.pharmacyPickup,
            status: row.status,
          }}
        />
      </div>
    </>
  );
}
