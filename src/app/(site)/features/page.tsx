export const metadata = { title: "Roles" };

export default function FeaturesPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Roles</p>
      <h1>Three doors on the same desk</h1>
      <div className="card-grid">
        <article className="card">
          <h2>Admin</h2>
          <p>Enters discharges, edits roles, deletes accounts, and runs DISCHARGE_PROGRESS. The admin role keeps every permission in code.</p>
        </article>
        <article className="card">
          <h2>Staff</h2>
          <p>Enters discharges, edits labels, and runs the progress job. Staff cannot edit roles or delete users.</p>
        </article>
        <article className="card">
          <h2>Person discharged</h2>
          <p>Marks their own items, adds questions for the next visit, and writes notes. They see only their checklist.</p>
        </article>
      </div>
    </div>
  );
}
