import Link from "next/link";

export const metadata = { title: "Page problem" };

export default function ServerErrorPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Ward desk</p>
      <h1>If a page fails</h1>
      <p className="lede">
        A failed page is a software problem. It is not a message about fever, bleeding, or the discharge the clinic
        entered. Retry the page. If it still fails, write to the desk from the contact form.
      </p>
      <p>When the page loads, progress is still items done / items. The desk does not replace a call to the clinic.</p>
      <Link className="btn" href="/contact">
        Contact the desk
      </Link>
    </main>
  );
}
