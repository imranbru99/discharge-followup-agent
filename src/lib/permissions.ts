export const PERMISSIONS = [
  {
    key: "discharges.read.own",
    name: "Read own discharge",
    description: "View the signed-in person's discharge checklist, items, and notes.",
  },
  {
    key: "discharges.write.own",
    name: "Update own discharge",
    description: "Mark checklist items and write notes on the signed-in person's discharge.",
  },
  {
    key: "discharges.read.all",
    name: "Read every discharge",
    description: "View discharge checklists for every person on this install.",
  },
  {
    key: "discharges.write.all",
    name: "Enter every discharge",
    description: "Enter ward checklists, follow-up dates, pharmacy pickup, and questions for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the DISCHARGE_PROGRESS queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due DISCHARGE_PROGRESS jobs and enqueue a checklist score.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change ward settings, including the listEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the ward journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit the pricing plan, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.lists",
    name: "Export every discharge",
    description: "Download a CSV of every discharge, item, and note.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["discharges.read.own", "discharges.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
