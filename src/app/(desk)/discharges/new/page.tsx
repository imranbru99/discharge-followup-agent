import { DischargeForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Enter discharge" };

export default async function NewDischargePage() {
  await requirePermission("discharges.write.all");
  const people = await activePeople();
  return (
    <>
      <p className="kicker">New discharge</p>
      <h1>Enter what the clinic already wrote</h1>
      <p className="lede">Ward, clinic, the day they left, the follow-up date, pharmacy pickup yes or no, and questions.</p>
      <div className="panel">
        <DischargeForm people={people} />
      </div>
    </>
  );
}
