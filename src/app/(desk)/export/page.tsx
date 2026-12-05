import Link from "next/link";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.lists");
  return (
    <>
      <p className="kicker">CSV</p>
      <h1>Download the checklist</h1>
      <p>{all ? "These files include every discharge you are allowed to export." : "These files include your own discharge."}</p>
      <div className="row-actions">
        <Link className="btn" href="/api/discharges/export">
          Discharges
        </Link>
        <Link className="btn btn-ghost" href="/api/items/export">
          Items
        </Link>
        <Link className="btn btn-ghost" href="/api/notes/export">
          Notes
        </Link>
      </div>
    </>
  );
}
