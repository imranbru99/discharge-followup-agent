export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <>
      <p className="kicker">Guide</p>
      <h1>How to use the discharge desk</h1>
      <ol className="fields">
        <li>Staff enter the ward name, clinic name, the day the person left, the follow-up date, and pharmacy pickup yes or no.</li>
        <li>Questions for the next visit go on their own lines. One question is one item.</li>
        <li>The person marks a line done when that checklist item is finished. Progress is items done / items.</li>
        <li>A note that says fever or bleeding shows: contact your clinic or emergency services.</li>
        <li>The desk does not add treatment instructions, medicine names, or doses.</li>
        <li>Staff can queue DISCHARGE_PROGRESS. The job stores the fraction when listEnabled is on.</li>
      </ol>
    </>
  );
}
