"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveRolePermissions, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveDischarge, saveNote, updateDischarge } from "@/server/discharge-actions";
import { ITEM_KINDS } from "@/lib/kinds";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={120} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={8} maxLength={2000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send to the ward desk"}
      </button>
    </form>
  );
}

export function ProfileForm({ name, phone, address }: { name: string; phone: string; address: string }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={phone} maxLength={40} />
        </label>
        <label>
          Address
          <input name="address" defaultValue={address} maxLength={200} />
        </label>
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

export function NoteForm({
  id,
  dischargeId,
  body,
  discharges,
}: {
  id?: string;
  dischargeId: string;
  body?: string;
  discharges: { id: string; label: string }[];
}) {
  const [state, action, pending] = useActionState(saveNote, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Discharge
        <select name="dischargeId" defaultValue={dischargeId} required>
          {discharges.map((row) => (
            <option key={row.id} value={row.id}>
              {row.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Note
        <textarea name="body" defaultValue={body} required minLength={2} maxLength={2000} />
      </label>
      <p className="muted">If the note says fever or bleeding, the page shows the clinic contact line and nothing else.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save note"}
      </button>
    </form>
  );
}

export function DischargeForm({
  people,
  discharge,
}: {
  people: { id: string; name: string; email: string }[];
  discharge?: {
    id: string;
    patientId: string;
    wardName: string;
    clinicName: string;
    dischargedOn: string;
    followUpOn: string;
    pharmacyPickup: boolean;
    status: string;
  };
}) {
  const actionFn = discharge ? updateDischarge : saveDischarge;
  const [state, action, pending] = useActionState(actionFn, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {discharge ? <input type="hidden" name="id" value={discharge.id} /> : null}
      {!discharge ? (
        <label>
          Person
          <select name="patientId" required defaultValue="">
            <option value="" disabled>
              Choose an account
            </option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.email}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="inline-fields">
        <label>
          Ward
          <input name="wardName" defaultValue={discharge?.wardName} required minLength={2} maxLength={120} />
        </label>
        <label>
          Clinic
          <input name="clinicName" defaultValue={discharge?.clinicName} required minLength={2} maxLength={120} />
        </label>
      </div>
      <div className="inline-fields">
        <label>
          Left the ward
          <input name="dischargedOn" type="date" defaultValue={discharge?.dischargedOn} required />
        </label>
        <label>
          Follow-up date
          <input name="followUpOn" type="date" defaultValue={discharge?.followUpOn} required />
        </label>
      </div>
      <label>
        Pharmacy pickup
        <select name="pharmacyPickup" defaultValue={discharge ? (discharge.pharmacyPickup ? "yes" : "no") : "yes"}>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
      </label>
      {discharge ? (
        <label>
          Status
          <select name="status" defaultValue={discharge.status}>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </label>
      ) : (
        <label>
          Questions for the next visit
          <textarea name="questions" placeholder="One question on each line" />
        </label>
      )}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : discharge ? "Save discharge" : "Enter discharge"}
      </button>
    </form>
  );
}

export function UserForm({
  actorRole,
  roles,
  user,
}: {
  actorRole: string;
  roles: { id: string; name: string }[];
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    active: boolean;
    roleId: string;
  };
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  const staff = actorRole !== "ADMIN";
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={user?.name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={user?.email} required />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={user?.phone} maxLength={40} />
        </label>
        <label>
          Address
          <input name="address" defaultValue={user?.address} maxLength={200} />
        </label>
      </div>
      <label>
        Role
        <select name="roleId" defaultValue={user?.roleId || roles.find((role) => role.name === "USER")?.id}>
          {roles
            .filter((role) => (staff ? role.name !== "ADMIN" : true))
            .map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
        </select>
      </label>
      <label>
        <span>
          <input type="checkbox" name="active" defaultChecked={user ? user.active : true} />{" "}
          Active
        </span>
      </label>
      <label>
        {user ? "New password (admin only, leave blank to keep)" : "Password"}
        <input name="password" type="password" minLength={user ? undefined : 8} maxLength={72} autoComplete="new-password" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function RoleForm({
  roleId,
  permissions,
  selected,
}: {
  roleId: string;
  permissions: { id: string; key: string; name: string; description: string }[];
  selected: string[];
}) {
  const [state, action, pending] = useActionState(saveRolePermissions, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="roleId" value={roleId} />
      <div className="check-list">
        {permissions.map((permission) => (
          <label key={permission.id}>
            <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.includes(permission.id)} />
            <span>
              <strong>{permission.name}</strong>
              <br />
              <span className="muted">{permission.description}</span>
            </span>
          </label>
        ))}
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save permissions"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={post?.title} required minLength={4} maxLength={140} />
      </label>
      <label>
        Address
        <input name="slug" defaultValue={post?.slug} maxLength={80} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={post?.excerpt} required minLength={8} maxLength={240} />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={post?.content} required minLength={20} maxLength={8000} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={post?.authorName || "After the Ward"} maxLength={80} />
      </label>
      <label>
        <span>
          <input type="checkbox" name="published" defaultChecked={post ? post.published : true} /> Published
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}

export function ItemKindFields({
  kind,
  label,
  detail,
}: {
  kind?: string;
  label?: string;
  detail?: string;
}) {
  return (
    <>
      <label>
        Line
        <select name="kind" defaultValue={kind || "question"}>
          {ITEM_KINDS.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Label
        <input name="label" defaultValue={label || "Question for the next visit"} required minLength={2} maxLength={80} />
      </label>
      <label>
        Detail
        <input name="detail" defaultValue={detail} required maxLength={240} />
      </label>
      <p className="muted">Follow-up detail is YYYY-MM-DD. Pharmacy detail is yes or no. A question is plain text.</p>
    </>
  );
}
