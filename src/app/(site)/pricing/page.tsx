import { prisma } from "@/lib/db";

export const metadata = { title: "Plan" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Plan</p>
      <h1>One plan for this install</h1>
      <p className="lede">The seed creates a single plan. It describes the ward desk on this machine. It is not a hospital bill.</p>
      <div className="plan-grid">
        {plans.map((plan) => (
          <article key={plan.id} className="card">
            <p className="kicker">{plan.period}</p>
            <h2>{plan.name}</h2>
            <p className="fraction" style={{ fontSize: "2.4rem" }}>
              {plan.price}
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("|").map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
