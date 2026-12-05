import Link from "next/link";
import { Logo } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";

const PUBLIC = [
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/checklist", "Checklist"],
  ["/ward", "The ward"],
  ["/visit-date", "Follow-up"],
  ["/pickup", "Pharmacy"],
  ["/pricing", "Plan"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user, companyName }: { user: SessionUser | null; companyName: string }) {
  return (
    <header className="site-bar">
      <div className="ward-bar">
        <Logo />
        <span className="sr-only">{companyName}</span>
        <nav className="top-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} className="top-link" href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Open checklist
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <p style={{ maxWidth: "38rem", margin: 0 }}>
          After the Ward keeps the discharge checklist the clinic entered. It records a follow-up date, pharmacy pickup
          yes or no, and questions for the next visit. It does not add treatment instructions. Software contact: Imran
          Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Desk mail: {supportEmail}.
        </p>
        <nav aria-label="Footer" style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/accessibility">Access</Link>
          <Link href="/flags">Flag words</Link>
          <Link href="/server-error">If a page fails</Link>
          <a href="https://github.com/imranbru99">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Ward desk"],
  ["/discharges", "Discharges"],
  ["/items", "Items"],
  ["/follow-ups", "Follow-up dates"],
  ["/pharmacy-pickup", "Pharmacy"],
  ["/questions", "Questions"],
  ["/notes", "Notes"],
  ["/progress", "Progress"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
] as const;

function current(path: string, href: string) {
  if (href === "/dashboard" || href === "/admin") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo light />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p style={{ margin: 0, opacity: 0.85, fontSize: "0.82rem" }}>{user.role}</p>
        <nav aria-label="Discharge desk">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin">
              Ward admin
            </Link>
          ) : null}
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div>
        <div className="pad">{children}</div>
      </div>
    </div>
  );
}

const ADMIN = [
  ["/admin", "Overview"],
  ["/admin/progress", "Scores"],
  ["/admin/discharges", "Discharges"],
  ["/admin/items", "Items"],
  ["/admin/notes", "Notes"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/audit", "Audit"],
  ["/admin/jobs", "Jobs"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/notifications", "Notices"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plan"],
  ["/admin/media", "Media"],
  ["/admin/export", "CSV"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="band">
        <strong>Ward admin</strong>
        <div className="row-actions">
          <span>{user.name}</span>
          <ThemeToggle />
          <Link className="btn btn-ghost" href="/dashboard">
            Back to the desk
          </Link>
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
      <div className="desk">
        <aside className="rail">
          <nav aria-label="Ward admin">
            {ADMIN.map(([href, label]) => (
              <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="pad">{children}</div>
      </div>
    </div>
  );
}
