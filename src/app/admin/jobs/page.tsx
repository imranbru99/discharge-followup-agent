import Link from "next/link";
import { ErrorNote, SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { runJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const error = one(query.error);
  return (
    <>
      <p className="kicker">Queue</p>
      <h1>DISCHARGE_PROGRESS</h1>
      <SavedNote flag={one(query.saved)} text={`Completed ${one(query.saved)} job runs.`} />
      <ErrorNote
        text={
          error === "duplicate"
            ? "A pending score job already exists for that discharge."
            : error === "missing"
              ? "That discharge was not found."
              : ""
        }
      />
      <form action={runJobs}>
        <button className="btn" type="submit">
          Run due jobs
        </button>
      </form>
      <table className="ledger">
        <thead>
          <tr>
            <th>Type</th>
            <th>Status</th>
            <th>When</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <Link href={`/admin/jobs/${job.id}`}>{job.type}</Link>
              </td>
              <td>{job.status}</td>
              <td>{formatWhen(job.runAt)}</td>
              <td>{job.result || job.lastError}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
