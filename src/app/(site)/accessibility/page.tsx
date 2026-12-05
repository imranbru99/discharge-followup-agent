export const metadata = { title: "Access" };

export default function AccessibilityPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Access</p>
      <h1>A white page with a blue rule</h1>
      <p>
        The public pages and the desk use hospital white and blue, a skip link, visible focus, and labels on every
        form field. Checklist boxes are buttons with names. The fraction is also written as items done / items.
      </p>
      <p>
        A day and night ward theme is stored in this browser. Print hides the navigation so a discharge can be printed
        as a short sheet. The red contact line for fever or bleeding is plain text, not a colour alone.
      </p>
      <p>If a control is hard to use, write to the desk from the contact page and name the screen.</p>
    </div>
  );
}
