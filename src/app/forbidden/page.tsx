import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Ward desk</p>
      <h1>That action is not on your role</h1>
      <p className="lede">
        Staff can enter discharges and run the progress job. Staff cannot edit role permissions or delete accounts.
        People leaving the ward mark their own checklist.
      </p>
      <div className="row-actions">
        <Link className="btn" href="/dashboard">
          Back to the desk
        </Link>
        <Link className="btn btn-ghost" href="/">
          Front page
        </Link>
      </div>
    </main>
  );
}
