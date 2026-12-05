import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, quotes, plans] = await Promise.all([
    publicBrand(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 1 }),
  ]);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">{brand.clinicLabel}</p>
          <h1>The checklist the ward already filled in.</h1>
          <p className="lede">
            {brand.companyName} holds the discharge the clinic entered before someone left: a follow-up date, pharmacy
            pickup yes or no, and questions for the next visit. Progress is items done / items.
          </p>
          <div className="row-actions">
            <Link className="btn" href="/register">
              Create an account
            </Link>
            <Link className="btn btn-ghost" href="/how-it-works">
              See the fraction
            </Link>
          </div>
          <p className="quiet-note">
            The desk does not add treatment instructions. If a note contains fever or bleeding, the page shows: contact
            your clinic or emergency services.
          </p>
        </div>
        <article className="sheet">
          <p className="kicker">Sample discharge, not a patient record</p>
          <p className="fraction">
            1 <span>/ 4</span>
          </p>
          <p>Items done / items on one sample checklist.</p>
          <ul className="fields" style={{ listStyle: "none", padding: 0 }}>
            <li className="line">
              <span className="line-label">
                <span className="box" data-on="true" /> Follow-up date: 12 Dec
              </span>
            </li>
            <li className="line">
              <span className="line-label">
                <span className="box" /> Pharmacy pickup: yes
              </span>
            </li>
            <li className="line">
              <span className="line-label">
                <span className="box" /> Ask about the ward letter
              </span>
            </li>
            <li className="line">
              <span className="line-label">
                <span className="box" /> Bring the discharge paper
              </span>
            </li>
          </ul>
        </article>
      </section>

      <section className="card-grid" style={{ marginTop: "1.4rem" }}>
        <article className="card">
          <h2>Follow-up date</h2>
          <p>The date the clinic wrote. Marking it done means the date is on the checklist, not that a new visit was booked.</p>
        </article>
        <article className="card">
          <h2>Pharmacy pickup</h2>
          <p>Yes or no, as the ward entered it. The line does not name a medicine and does not change a prescription.</p>
        </article>
        <article className="card">
          <h2>Questions</h2>
          <p>Words to take to the visit already dated. The checklist stores them. It does not answer them.</p>
        </article>
      </section>

      {quotes.length ? (
        <section style={{ marginTop: "2rem" }}>
          <p className="kicker">From the desk</p>
          <h2>What people say the checklist is</h2>
          <div className="card-grid">
            {quotes.map((quote) => (
              <blockquote key={quote.id} className="card">
                <p className="quote">“{quote.quote}”</p>
                <p>
                  <strong>{quote.name}</strong>
                  <br />
                  <span className="muted">{quote.role}</span>
                </p>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      {plans[0] ? (
        <section className="panel" style={{ marginTop: "2rem" }}>
          <p className="kicker">One plan</p>
          <h2>
            {plans[0].name} · {plans[0].price}
          </h2>
          <p>{plans[0].description}</p>
          <Link className="btn" href="/pricing">
            Read the plan
          </Link>
        </section>
      ) : null}
    </div>
  );
}
