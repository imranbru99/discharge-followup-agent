import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Messages</p>
      <h1>Contact form</h1>
      <SavedNote flag={one(query.saved)} text="Message removed." />
      <table className="ledger">
        <thead>
          <tr>
            <th>From</th>
            <th>Subject</th>
            <th>When</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.email}</td>
              <td>
                <Link href={`/admin/contacts/${row.id}`}>{row.subject}</Link>
              </td>
              <td>{formatWhen(row.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
