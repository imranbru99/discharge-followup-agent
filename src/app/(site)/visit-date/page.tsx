export const metadata = { title: "Follow-up date" };

export default function VisitDatePage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Follow-up</p>
      <h1>One date, written by the clinic</h1>
      <p className="lede">
        The follow-up date is the day the ward already put on the discharge paper. The checklist repeats that day so it
        can be marked done.
      </p>
      <p>
        Marking the line done does not confirm attendance, book a room, or change the appointment. If the clinic changes
        the date, staff edit the discharge and the follow-up line updates with it.
      </p>
      <p>The desk lists every open follow-up date for the accounts a person is allowed to see. It does not rank them.</p>
    </div>
  );
}
