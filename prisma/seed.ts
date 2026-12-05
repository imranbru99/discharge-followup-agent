import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

function atNoon(offsetDays: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
}

function iso(offsetDays: number) {
  const date = atNoon(offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.note.deleteMany();
  await prisma.item.deleteMany();
  await prisma.discharge.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissions = await Promise.all(
    PERMISSIONS.map((permission) =>
      prisma.permission.create({
        data: { key: permission.key, name: permission.name, description: permission.description },
      }),
    ),
  );
  const byKey = new Map(permissions.map((permission) => [permission.key, permission.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full ward desk, including role edits and account deletion.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Enters discharges and runs progress jobs. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Marks their own discharge checklist and writes notes.",
    },
  });

  async function grant(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }

  await grant(
    adminRole.id,
    PERMISSIONS.map((permission) => permission.key),
  );
  await grant(
    staffRole.id,
    PERMISSIONS.map((permission) => permission.key).filter((key) => !STAFF_EXCLUDED.includes(key)),
  );
  await grant(userRole.id, [...USER_PERMISSIONS]);

  const [admin, staff, patient] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Ward Admin",
        email: "admin@afterward.test",
        passwordHash: await bcrypt.hash("Admin12345!", 10),
        phone: "Ward office",
        roleId: adminRole.id,
      },
    }),
    prisma.user.create({
      data: {
        name: "Ward Clerk",
        email: "staff@afterward.test",
        passwordHash: await bcrypt.hash("Staff12345!", 10),
        phone: "Ward office",
        roleId: staffRole.id,
      },
    }),
    prisma.user.create({
      data: {
        name: "Discharged Patient",
        email: "user@afterward.test",
        passwordHash: await bcrypt.hash("User12345!", 10),
        phone: "Home line",
        address: "Harbor street",
        roleId: userRole.id,
      },
    }),
  ]);

  const followUp = iso(6);
  const discharge = await prisma.discharge.create({
    data: {
      patientId: patient.id,
      enteredById: staff.id,
      wardName: "East Ward",
      clinicName: "Harbor General",
      dischargedOn: atNoon(-2),
      followUpOn: atNoon(6),
      pharmacyPickup: true,
      status: "open",
      scoredDone: 1,
      scoredTotal: 4,
      scoredAt: atNoon(-1),
      items: {
        create: [
          { kind: "follow_up", label: "Follow-up date", detail: followUp, sortOrder: 0, done: true, doneAt: atNoon(-1) },
          { kind: "pharmacy", label: "Pharmacy pickup", detail: "yes", sortOrder: 1, done: false },
          {
            kind: "question",
            label: "Question for the next visit",
            detail: "Ask the clinic to walk through the discharge paper they already gave me.",
            sortOrder: 2,
            done: false,
          },
          {
            kind: "question",
            label: "Question for the next visit",
            detail: "Bring the ward letter and ask where it should be filed.",
            sortOrder: 3,
            done: false,
          },
        ],
      },
    },
  });

  await prisma.note.createMany({
    data: [
      {
        dischargeId: discharge.id,
        authorId: patient.id,
        alert: false,
        body: "The follow-up date on the paper matches the date the ward clerk typed. Pharmacy pickup is still marked yes.",
      },
      {
        dischargeId: discharge.id,
        authorId: patient.id,
        alert: true,
        body: "The dressing note from home mentions bleeding at the edge. I am not asking the checklist to explain it.",
      },
      {
        dischargeId: discharge.id,
        authorId: staff.id,
        alert: true,
        body: "Patient called the desk and said they woke with a fever. The note only records the words.",
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: patient.id,
        title: "Discharge entered",
        body: "Harbor General entered East Ward. Progress is items done / items. The checklist does not add treatment instructions.",
        read: true,
      },
      {
        userId: patient.id,
        title: "Discharge note",
        body: "contact your clinic or emergency services.",
        read: false,
      },
    ],
  });

  await prisma.job.create({
    data: {
      type: "DISCHARGE_PROGRESS",
      payload: JSON.stringify({ dischargeId: discharge.id }),
      status: "completed",
      result: "1 / 4",
      attempts: 1,
      runAt: atNoon(-1),
      createdById: staff.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "DISCHARGE_PROGRESS",
      payload: JSON.stringify({ dischargeId: discharge.id }),
      status: "pending",
      runAt: new Date(),
      createdById: staff.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: staff.id,
      action: "discharge.create",
      entity: "Discharge",
      entityId: discharge.id,
      detail: "Entered East Ward for user@afterward.test. Follow-up date, pharmacy pickup yes, and two questions.",
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "settings.seed",
      entity: "Setting",
      entityId: null,
      detail: "listEnabled starts on.",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "After the Ward" },
      { key: "supportEmail", value: "desk@afterward.test" },
      { key: "clinicLabel", value: "Harbor General" },
      { key: "listEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "items-done-over-items",
        title: "Items done, divided by items",
        excerpt: "The only progress number on After the Ward is a count of checklist lines the clinic already entered.",
        authorName: "After the Ward",
        published: true,
        publishedAt: atNoon(-12),
        content: [
          "A discharge holds the lines the ward typed: a follow-up date, pharmacy pickup yes or no, and questions for the next visit. Each line is an item.",
          "Progress is items done / items. If one line is marked done and the clinic entered four items, the desk shows 1 / 4. Open lines stay in the denominator.",
          "The live fraction is counted from the boxes. DISCHARGE_PROGRESS stores the same fraction when the listEnabled flag is on. The stored copy can lag until the job runs.",
        ].join("\n\n"),
      },
      {
        slug: "pharmacy-yes-or-no",
        title: "Pharmacy pickup is yes or no",
        excerpt: "The ward types yes or no. The checklist does not name a medicine and does not change a prescription.",
        authorName: "After the Ward",
        published: true,
        publishedAt: atNoon(-8),
        content: [
          "Leaving a ward often includes a line about whether a pharmacy pickup was part of the paperwork. After the Ward keeps that line as yes or no.",
          "The app has no field for a drug name or a dose. Marking the line done records that the checklist item is finished. It does not record what was collected.",
          "If the clerk typed the wrong answer, staff edit the discharge. The pharmacy line follows. Editing the line does not edit treatment.",
        ].join("\n\n"),
      },
      {
        slug: "fever-and-bleeding-on-a-note",
        title: "When a note says fever or bleeding",
        excerpt: "Those two words show one fixed line. The desk does not add steps after them.",
        authorName: "After the Ward",
        published: true,
        publishedAt: atNoon(-4),
        content: [
          "Notes and question text are stored as written. If the text contains fever or bleeding, the page shows: contact your clinic or emergency services.",
          "That sentence is the whole notice. It is not a reading of the note and it is not a treatment instruction. The words can sit inside a longer sentence.",
          "Questions for the next visit stay questions. The checklist does not answer them. Care questions go back to the clinic that dated the follow-up.",
        ].join("\n\n"),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Person leaving East Ward",
        role: "Marks the lines the clerk typed",
        quote: "I can see the follow-up date, that pharmacy pickup is yes, and the two questions I want to ask. The fraction is 1 / 4. It does not tell me what to do next.",
        sortOrder: 1,
      },
      {
        name: "Harbor General clerk",
        role: "Types the discharge before someone goes home",
        quote: "We type the date already on the paper and yes or no for pickup. The desk shows those words. It does not write a new instruction.",
        sortOrder: 2,
      },
      {
        name: "Ward office",
        role: "Reads the stored score",
        quote: "1 / 4 is a count of items. If a note says fever, the screen shows the contact line and stops there.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.create({
    data: {
      name: "Ward desk",
      price: "0",
      period: "This install",
      description: "One SQLite file, three roles, and the discharge checklist a clinic already entered.",
      features: "Follow-up date|Pharmacy yes or no|Questions for the next visit|DISCHARGE_PROGRESS job|listEnabled flag",
      highlighted: true,
      sortOrder: 1,
    },
  });

  await prisma.mediaAsset.create({
    data: {
      name: "Ward mark",
      path: "/marks/ward.svg",
      mime: "image/svg+xml",
      note: "Blue square used on public pages. Not a clinical image.",
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Front desk visitor",
      email: "visitor@afterward.test",
      subject: "Where the fraction comes from",
      message: "Please confirm the public page shows items done divided by items, and that fever in a note only shows the clinic contact line.",
    },
  });

  console.log(`Seeded discharge ${discharge.id} for ${patient.email}. Live items should read 1 / 4. Stored score is 1 / 4 until the pending job runs.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
