import { publicBrand } from "@/lib/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">About</p>
      <h1>A ward desk for the paper that already exists</h1>
      <p className="lede">
        {brand.companyName} is a discharge checklist for {brand.clinicLabel} and any clinic that already writes a
        follow-up date, a pharmacy pickup yes or no, and questions for the next visit.
      </p>
      <p>
        Staff type those lines when someone leaves the ward. The person marks each line done. Progress is items done /
        items. A stored copy of that fraction is written by a DISCHARGE_PROGRESS job when the listEnabled flag is on.
      </p>
      <p>
        The software does not invent a care plan. It does not name medicines, doses, or steps. If a note contains fever
        or bleeding, the only extra line is: contact your clinic or emergency services.
      </p>
      <p>
        Accounts are admin, staff, and the person who was discharged. Staff can enter checklists and run jobs. Staff
        cannot edit roles or delete users.
      </p>
      <p>
        Built by Imran Ahmed. Write to <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> or see{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>. Desk mail for this install is {brand.supportEmail}.
      </p>
    </div>
  );
}
