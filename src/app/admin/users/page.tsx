import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Accounts" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const people = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <>
      <p className="kicker">Accounts</p>
      <h1>People on this install</h1>
      <SavedNote flag={one(query.saved)} text="Account removed." />
      {can(actor, "users.write") ? (
        <p>
          <Link className="btn" href="/admin/users/new">
            New account
          </Link>
        </p>
      ) : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => (
            <tr key={person.id}>
              <td>
                <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
              </td>
              <td>{person.email}</td>
              <td>{person.role.name}</td>
              <td>{person.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
