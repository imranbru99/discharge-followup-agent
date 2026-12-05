import Link from "next/link";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { listEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Ward admin" };

export default async function AdminHomePage() {
  await requireDesk();
  const [discharges, users, jobs, notes, enabled] = await Promise.all([
    prisma.discharge.findMany({ include: { items: true } }),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending", type: "DISCHARGE_PROGRESS" } }),
    prisma.note.count({ where: { alert: true } }),
    listEnabled(),
  ]);
  const live = discharges.reduce(
    (sum, row) => {
      const fraction = itemFraction(row.items);
      return { done: sum.done + fraction.done, total: sum.total + fraction.total };
    },
    { done: 0, total: 0 },
  );
  const cards = [
    ["Discharges", String(discharges.length), "/admin/discharges"],
    ["Items done / items", `${live.done} / ${live.total}`, "/admin/progress"],
    ["Pending jobs", String(jobs), "/admin/jobs"],
    ["Flag notes", String(notes), "/admin/notes"],
    ["Accounts", String(users), "/admin/users"],
    ["listEnabled", enabled ? "on" : "off", "/admin/settings"],
  ];
  return (
    <>
      <p className="kicker">Overview</p>
      <h1>Ward admin</h1>
      <div className="stat-row">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="card stat">
            <span className="muted">{label}</span>
            <b>{value}</b>
          </Link>
        ))}
      </div>
    </>
  );
}
