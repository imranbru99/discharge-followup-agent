import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: "36rem" }}>
      <p className="kicker">Account</p>
      <h1>Create a patient account</h1>
      <p className="lede">
        New accounts start as the person who was discharged. A checklist appears after staff enter the ward, the
        follow-up date, and pharmacy pickup.
      </p>
      <div className="panel">
        <RegisterForm />
      </div>
      <p>
        Already on the desk? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
