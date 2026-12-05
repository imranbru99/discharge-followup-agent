import Link from "next/link";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Export" };

export default async function AdminExportPage() {
  await requirePermission("export.lists");
  return (
    <>
      <p className="kicker">CSV</p>
      <h1>Every discharge on this install</h1>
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
