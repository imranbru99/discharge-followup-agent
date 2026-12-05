import { LoginForm } from "@/components/forms";
import { one } from "@/lib/dates";

function safePath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const next = safePath(one(query.next));
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: "36rem" }}>
      <p className="kicker">Sign in</p>
      <h1>Open the discharge desk</h1>
      <p className="lede">Admin, staff, and the person who was discharged each use their own email.</p>
      <div className="panel">
        <LoginForm next={next} />
      </div>
    </div>
  );
}
