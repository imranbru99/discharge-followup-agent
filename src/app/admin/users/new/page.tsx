import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <p className="kicker">Account</p>
      <h1>New account</h1>
      <div className="panel">
        <UserForm actorRole={actor.role} roles={roles} />
      </div>
    </>
  );
}
