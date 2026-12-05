import { ErrorNote, SavedNote } from "@/components/bits";
import { one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { deletePricing, savePricing } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plan admin" };

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Plan</p>
      <h1>The install plan</h1>
      <SavedNote flag={one(query.saved)} text="Plan updated." />
      <ErrorNote
        text={
          one(query.error) === "fields"
            ? "Name and price are required."
            : one(query.error) === "last"
              ? "Keep the one plan, or add another before removing this one."
              : ""
        }
      />
      <p>The seed creates one plan. Edit it here. Removing it is blocked while it is the only plan.</p>
      {plans.map((plan) => (
        <form key={plan.id} className="panel fields" action={savePricing}>
          <input type="hidden" name="id" value={plan.id} />
          <div className="inline-fields">
            <label>
              Name
              <input name="name" defaultValue={plan.name} required />
            </label>
            <label>
              Price
              <input name="price" defaultValue={plan.price} required />
            </label>
          </div>
          <label>
            Period
            <input name="period" defaultValue={plan.period} />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={plan.description} />
          </label>
          <label>
            Features, separated by |
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
          </label>
          <label>
            <span>
              <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} /> Highlighted
            </span>
          </label>
          <button className="btn" type="submit">
            Save plan
          </button>
        </form>
      ))}
      {plans.length > 1
        ? plans.map((plan) => (
            <form key={`del-${plan.id}`} action={deletePricing}>
              <input type="hidden" name="id" value={plan.id} />
              <button className="btn btn-ghost" type="submit">
                Remove {plan.name}
              </button>
            </form>
          ))
        : null}
    </>
  );
}
