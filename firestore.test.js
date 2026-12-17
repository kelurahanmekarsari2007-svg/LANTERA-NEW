const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const crypto = require("node:crypto");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const WARGA_A = "warga_alice_1";
const WARGA_B = "warga_bob_2";
const RT_01_02 = "rt_01_02_uid";
const RT_02_01 = "rt_02_01_uid";
const RW_01 = "rw_01_uid";
const RW_02 = "rw_02_uid";
const ADMIN_UID = "admin_mekarsari_1";
const ADMIN_EMAIL = "kelurahan.mekarsari2007@gmail.com";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function inviteHash(username, password) {
  return crypto
    .createHash("sha256")
    .update(`lantera_mekarsari_invite_v1:${username.trim().toLowerCase()}:${password.trim()}`)
    .digest("hex");
}

function validSubmissionPayload(uid, overrides = {}) {
  const now = new Date(Date.now() - 2000);
  return {
    userId: uid,
    trackingCode: "LNT-202612-1001",
    serviceCode: "F.24",
    serviceName: "Surat Keterangan Usaha",
    applicantName: "Siti Aminah",
    applicantEmail: "siti@example.com",
    applicantWhatsapp: "081234567890",
    nik: "3279014505900001",
    lingkungan: "Cimenyan I",
    rw: "001",
    rt: "002",
    purpose: "Pengajuan KUR Bank BRI",
    formData: { bidang_usaha: "Warung Sembako" },
    attachmentSlots: ["ktp"],
    statusHistory: [
      {
        status: "MENUNGGU_RT",
        note: "Permohonan dikirim oleh pemohon.",
        actorName: "Siti Aminah",
        actorRole: "warga",
        timestampMillis: Date.now() - 2000,
      },
    ],
    status: "MENUNGGU_RT",
    statementAccepted: true,
    printCount: 0,
    rtVerified: false,
    rwVerified: false,
    rtStatementAccepted: false,
    rwStatementAccepted: false,
    bypassedByAdmin: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

async function seedStaffRoles() {
  const now = new Date(Date.now() - 2000);
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("staffRoles").doc(RT_01_02).set({
      userId: RT_01_02, email: "rt12@gmail.com", role: "rt", kodeWilayah: "RW01-RT02",
      lingkungan: "Cimenyan I", rw: "001", rt: "002", name: "YANA SURYANA",
      jabatan: "KETUA RT. 02/01", active: true, assignedBy: ADMIN_UID, updatedAt: now,
    });
    await db.collection("staffRoles").doc(RT_02_01).set({
      userId: RT_02_01, email: "rt21@gmail.com", role: "rt", kodeWilayah: "RW02-RT01",
      lingkungan: "Cimenyan I", rw: "002", rt: "001", name: "TATANG SURYANA",
      jabatan: "KETUA RT. 01/02", active: true, assignedBy: ADMIN_UID, updatedAt: now,
    });
    await db.collection("staffRoles").doc(RW_01).set({
      userId: RW_01, email: "rw01@gmail.com", role: "rw", kodeWilayah: "RW01",
      lingkungan: "Cimenyan I", rw: "001", rt: "", name: "CICIH SUWIARTI, SE",
      jabatan: "KETUA RW. 01", active: true, assignedBy: ADMIN_UID, updatedAt: now,
    });
    await db.collection("staffRoles").doc(RW_02).set({
      userId: RW_02, email: "rw02@gmail.com", role: "rw", kodeWilayah: "RW02",
      lingkungan: "Cimenyan I", rw: "002", rt: "", name: "UNDANG YUHANA",
      jabatan: "KETUA RW. 02", active: true, assignedBy: ADMIN_UID, updatedAt: now,
    });
  });
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules, host: emulatorHost, port: emulatorPort },
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  if (testEnv) await testEnv.clearFirestore();
});

test("Unauthenticated users cannot read or write any collection", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(db.collection("submissions").get());
  await assertFails(db.collection("officials").get());
  await assertFails(db.collection("officialInvites").get());
  await assertFails(db.collection("staffRoles").get());
  await assertFails(db.collection("citizens").get());
  await assertFails(db.collection("submissions").doc("sub_1").set(validSubmissionPayload(WARGA_A)));
});

test("Warga submits at MENUNGGU_RT, cannot bypass RT/RW, cannot self-assign staff role or list officials", async () => {
  const dbA = testEnv.authenticatedContext(WARGA_A, { email: "a@gmail.com", email_verified: true }).firestore();
  const dbB = testEnv.authenticatedContext(WARGA_B, { email: "b@gmail.com", email_verified: true }).firestore();

  await assertSucceeds(dbA.collection("submissions").doc("sub_1").set(validSubmissionPayload(WARGA_A)));
  await assertSucceeds(dbA.collection("submissions").where("userId", "==", WARGA_A).get());
  await assertFails(dbA.collection("submissions").get());
  await assertFails(dbB.collection("submissions").doc("sub_1").get());
  await assertFails(dbA.collection("officials").get());
  await assertFails(dbA.collection("officialInvites").get());
  await assertFails(dbA.collection("submissions").doc("sub_bad").set(validSubmissionPayload(WARGA_A, { status: "MENUNGGU" })));
  await assertFails(dbA.collection("submissions").doc("sub_bad2").set(validSubmissionPayload(WARGA_A, { rtVerified: true })));
  await assertFails(dbA.collection("submissions").doc("sub_1").update({ status: "MENUNGGU_RW", rtVerified: true, rtStatementAccepted: true, updatedAt: new Date(Date.now() - 500) }));
  await assertFails(dbA.collection("staffRoles").doc(WARGA_A).set({
    userId: WARGA_A, email: "a@gmail.com", role: "rt", kodeWilayah: "RW01-RT02",
    rw: "001", rt: "002", name: "Fake", jabatan: "RT", active: true, assignedBy: WARGA_A,
    updatedAt: new Date(Date.now() - 500),
  }));
});

test("RT/RW strict territory isolation, RW waits for RT, statement required, no editing applicant data", async () => {
  await seedStaffRoles();
  const now = new Date(Date.now() - 1000);
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("submissions").doc("sub_1").set(validSubmissionPayload(WARGA_A));
    await db.collection("submissions").doc("sub_1").collection("attachments").doc("ktp").set({
      userId: WARGA_A, slotId: "ktp", label: "KTP", mimeType: "image/jpeg",
      base64Data: "0123456789abcdef0123", createdAt: now,
    });
  });

  const rtOwn = testEnv.authenticatedContext(RT_01_02, { email: "rt12@gmail.com", email_verified: true }).firestore();
  const rtOther = testEnv.authenticatedContext(RT_02_01, { email: "rt21@gmail.com", email_verified: true }).firestore();
  const rwOwn = testEnv.authenticatedContext(RW_01, { email: "rw01@gmail.com", email_verified: true }).firestore();
  const rwOther = testEnv.authenticatedContext(RW_02, { email: "rw02@gmail.com", email_verified: true }).firestore();

  // RT own can query & read submission + attachment; other RT cannot
  await assertSucceeds(rtOwn.collection("submissions").where("rw", "==", "001").where("rt", "==", "002").get());
  await assertSucceeds(rtOwn.collection("submissions").doc("sub_1").collection("attachments").get());
  await assertFails(rtOwn.collection("submissions").get());
  await assertFails(rtOther.collection("submissions").doc("sub_1").get());
  await assertFails(rtOther.collection("submissions").doc("sub_1").collection("attachments").get());
  await assertFails(rtOwn.collection("citizens").get());

  // RW cannot read sub_1 before RT verifies it
  await assertFails(rwOwn.collection("submissions").doc("sub_1").get());
  await assertSucceeds(rwOwn.collection("submissions").where("rw", "==", "001").where("rtVerified", "==", true).get());

  // RT cannot approve without rtStatementAccepted
  await assertFails(rtOwn.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU_RW", rtVerified: true, rtStatementAccepted: false, updatedAt: new Date(Date.now() - 500),
  }));

  // RT cannot edit applicantName or jump straight to MENUNGGU
  await assertFails(rtOwn.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU_RW", rtVerified: true, rtStatementAccepted: true, applicantName: "Tampered", updatedAt: new Date(Date.now() - 500),
  }));
  await assertFails(rtOwn.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU", rtVerified: true, rtStatementAccepted: true, updatedAt: new Date(Date.now() - 500),
  }));

  // RT approves properly
  await assertSucceeds(rtOwn.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU_RW",
    rtVerified: true,
    rtVerifiedBy: "YANA SURYANA",
    rtVerifiedAt: new Date(Date.now() - 500),
    rtNote: "Data sesuai.",
    rtStatementAccepted: true,
    statusHistory: [...validSubmissionPayload(WARGA_A).statusHistory, {
      status: "MENUNGGU_RW", note: "Diverifikasi RT", actorName: "YANA SURYANA", actorRole: "rt", timestampMillis: Date.now() - 500,
    }],
    updatedAt: new Date(Date.now() - 500),
  }));

  // RT cannot mutate again after moving to MENUNGGU_RW
  await assertFails(rtOwn.collection("submissions").doc("sub_1").update({
    status: "DITOLAK", rtVerified: false, rtNote: "Batal", adminNote: "Batal", updatedAt: new Date(Date.now() - 400),
  }));

  // Now RW own can read & verify; RW other cannot
  await assertSucceeds(rwOwn.collection("submissions").doc("sub_1").get());
  await assertSucceeds(rwOwn.collection("submissions").doc("sub_1").collection("attachments").get());
  await assertFails(rwOther.collection("submissions").doc("sub_1").get());

  // RW approves without statement fails
  await assertFails(rwOwn.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU", rwVerified: true, rwStatementAccepted: false, updatedAt: new Date(Date.now() - 300),
  }));

  // RW approves properly
  await assertSucceeds(rwOwn.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU",
    rwVerified: true,
    rwVerifiedBy: "CICIH SUWIARTI, SE",
    rwVerifiedAt: new Date(Date.now() - 300),
    rwNote: "Disetujui RW 01.",
    rwStatementAccepted: true,
    statusHistory: [...validSubmissionPayload(WARGA_A).statusHistory, {
      status: "MENUNGGU", note: "Diverifikasi RW", actorName: "CICIH SUWIARTI, SE", actorRole: "rw", timestampMillis: Date.now() - 300,
    }],
    updatedAt: new Date(Date.now() - 300),
  }));
});

test("Admin cannot skip RT/RW directly without bypass, and can bypass with reason then process and print", async () => {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("submissions").doc("sub_1").set(validSubmissionPayload(WARGA_A));
  });
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();

  // Direct jump to DIPROSES or DISETUJUI fails while awaiting RT
  await assertFails(adminDb.collection("submissions").doc("sub_1").update({
    status: "DIPROSES", updatedAt: new Date(Date.now() - 800),
  }));
  await assertFails(adminDb.collection("submissions").doc("sub_1").update({
    status: "DISETUJUI", updatedAt: new Date(Date.now() - 800),
  }));

  // Bypass without reason fails
  await assertFails(adminDb.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU", rtVerified: true, rwVerified: true, bypassedByAdmin: true, bypassReason: "",
    updatedAt: new Date(Date.now() - 700),
  }));

  // Bypass with reason succeeds
  const t = new Date(Date.now() - 600);
  await assertSucceeds(adminDb.collection("submissions").doc("sub_1").update({
    status: "MENUNGGU",
    rtVerified: true, rtVerifiedBy: "Bypass Admin", rtVerifiedAt: t, rtNote: "Ketua RT sedang di luar kota", rtStatementAccepted: true,
    rwVerified: true, rwVerifiedBy: "Bypass Admin", rwVerifiedAt: t, rwNote: "Ketua RT sedang di luar kota", rwStatementAccepted: true,
    bypassedByAdmin: true, bypassReason: "Ketua RT sedang di luar kota", bypassedBy: "Admin", bypassedAt: t,
    updatedAt: t,
  }));

  // Now admin can approve and print
  await assertSucceeds(adminDb.collection("submissions").doc("sub_1").update({
    status: "DISETUJUI", letterNumber: "", adminNote: "Siap diambil.", updatedAt: new Date(Date.now() - 400),
  }));
  await assertSucceeds(adminDb.collection("submissions").doc("sub_1").update({
    printCount: 1, lastPrintedAt: new Date(Date.now() - 200), updatedAt: new Date(Date.now() - 200),
  }));
});

test("Atomic SHA-256 invite claim grants exact staffRole once and blocks replay or role tampering", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const wargaADb = testEnv.authenticatedContext(WARGA_A, { email: "a@gmail.com", email_verified: true }).firestore();
  const wargaBDb = testEnv.authenticatedContext(WARGA_B, { email: "b@gmail.com", email_verified: true }).firestore();

  const id = inviteHash("3279010101800001", "3279010101800001");
  const now = new Date(Date.now() - 2000);
  await assertSucceeds(adminDb.collection("officialInvites").doc(id).set({
    role: "rt", kodeWilayah: "RW01-RT02", lingkungan: "Cimenyan I",
    rw: "001", rt: "002", name: "YANA SURYANA", jabatan: "KETUA RT. 02/01",
    claimed: false, createdBy: ADMIN_UID, createdAt: now,
  }));

  // Non-admin cannot list invites or get a wrong/nonexistent hash
  await assertFails(wargaADb.collection("officialInvites").get());
  await assertFails(wargaADb.collection("officialInvites").doc(inviteHash("wrong", "wrong")).get());

  // Claim with tampered role (rw instead of rt) fails
  const badBatch = wargaADb.batch();
  badBatch.update(wargaADb.collection("officialInvites").doc(id), {
    claimed: true, claimedBy: WARGA_A, claimedAt: new Date(Date.now() - 1000),
  });
  badBatch.set(wargaADb.collection("staffRoles").doc(WARGA_A), {
    userId: WARGA_A, email: "a@gmail.com", role: "rw", kodeWilayah: "RW01-RT02",
    lingkungan: "Cimenyan I", rw: "001", rt: "002", name: "YANA SURYANA",
    jabatan: "KETUA RT. 02/01", active: true, assignedBy: WARGA_A, inviteId: id,
    updatedAt: new Date(Date.now() - 1000),
  });
  await assertFails(badBatch.commit());

  // Valid atomic claim succeeds
  const okBatch = wargaADb.batch();
  okBatch.update(wargaADb.collection("officialInvites").doc(id), {
    claimed: true, claimedBy: WARGA_A, claimedAt: new Date(Date.now() - 500),
  });
  okBatch.set(wargaADb.collection("staffRoles").doc(WARGA_A), {
    userId: WARGA_A, email: "a@gmail.com", role: "rt", kodeWilayah: "RW01-RT02",
    lingkungan: "Cimenyan I", rw: "001", rt: "002", name: "YANA SURYANA",
    jabatan: "KETUA RT. 02/01", active: true, assignedBy: WARGA_A, inviteId: id,
    updatedAt: new Date(Date.now() - 500),
  });
  await assertSucceeds(okBatch.commit());

  // Second user cannot replay claimed invite
  const replayBatch = wargaBDb.batch();
  replayBatch.update(wargaBDb.collection("officialInvites").doc(id), {
    claimed: true, claimedBy: WARGA_B, claimedAt: new Date(Date.now() - 200),
  });
  replayBatch.set(wargaBDb.collection("staffRoles").doc(WARGA_B), {
    userId: WARGA_B, email: "b@gmail.com", role: "rt", kodeWilayah: "RW01-RT02",
    lingkungan: "Cimenyan I", rw: "001", rt: "002", name: "YANA SURYANA",
    jabatan: "KETUA RT. 02/01", active: true, assignedBy: WARGA_B, inviteId: id,
    updatedAt: new Date(Date.now() - 200),
  });
  await assertFails(replayBatch.commit());
});

test("Legacy MENUNGGU submissions remain processable by admin without bypass and RT/RW can reject with note", async () => {
  await seedStaffRoles();
  const now = new Date(Date.now() - 2000);
  const legacyDoc = validSubmissionPayload(WARGA_A, { status: "MENUNGGU" });
  delete legacyDoc.rtVerified;
  delete legacyDoc.rwVerified;
  delete legacyDoc.rtStatementAccepted;
  delete legacyDoc.rwStatementAccepted;
  delete legacyDoc.bypassedByAdmin;

  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("submissions").doc("sub_legacy").set(legacyDoc);
    await ctx.firestore().collection("submissions").doc("sub_rej").set(validSubmissionPayload(WARGA_A));
  });

  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const rtOwn = testEnv.authenticatedContext(RT_01_02, { email: "rt12@gmail.com", email_verified: true }).firestore();

  await assertSucceeds(adminDb.collection("submissions").doc("sub_legacy").update({
    status: "DIPROSES", updatedAt: new Date(Date.now() - 500),
  }));

  // RT reject without note fails; with note >= 3 chars succeeds
  await assertFails(rtOwn.collection("submissions").doc("sub_rej").update({
    status: "DITOLAK", rtVerified: false, rtVerifiedBy: "YANA", rtVerifiedAt: now,
    rtNote: "", adminNote: "", updatedAt: new Date(Date.now() - 400),
  }));
  await assertSucceeds(rtOwn.collection("submissions").doc("sub_rej").update({
    status: "DITOLAK", rtVerified: false, rtVerifiedBy: "YANA", rtVerifiedAt: now,
    rtNote: "Foto KTP buram", adminNote: "Foto KTP buram", updatedAt: new Date(Date.now() - 400),
  }));
});

test("Staff owner can increment own login telemetry safely and cannot tamper with role or count", async () => {
  await seedStaffRoles();
  const rtDb = testEnv.authenticatedContext(RT_01_02, { email: "rt12@gmail.com", email_verified: true }).firestore();
  const otherDb = testEnv.authenticatedContext(RT_02_01, { email: "rt21@gmail.com", email_verified: true }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();

  const t1 = new Date(Date.now() - 1000);
  // First login telemetry succeeds (0 -> 1, sets firstLoginAt)
  await assertSucceeds(rtDb.collection("staffRoles").doc(RT_01_02).update({
    firstLoginAt: t1, lastLoginAt: t1, loginCount: 1, updatedAt: t1,
  }));

  const t2 = new Date(Date.now() - 500);
  // Subsequent login telemetry succeeds (1 -> 2, leaves firstLoginAt intact)
  await assertSucceeds(rtDb.collection("staffRoles").doc(RT_01_02).update({
    lastLoginAt: t2, loginCount: 2, updatedAt: t2,
  }));

  const t3 = new Date(Date.now() - 200);
  // Skipping loginCount fails
  await assertFails(rtDb.collection("staffRoles").doc(RT_01_02).update({
    lastLoginAt: t3, loginCount: 7, updatedAt: t3,
  }));
  // Overwriting firstLoginAt fails
  await assertFails(rtDb.collection("staffRoles").doc(RT_01_02).update({
    firstLoginAt: t3, lastLoginAt: t3, loginCount: 3, updatedAt: t3,
  }));
  // Tampering with role fails
  await assertFails(rtDb.collection("staffRoles").doc(RT_01_02).update({
    role: "rw", lastLoginAt: t3, loginCount: 3, updatedAt: t3,
  }));
  // Another staff member cannot update someone else's login count
  await assertFails(otherDb.collection("staffRoles").doc(RT_01_02).update({
    lastLoginAt: t3, loginCount: 3, updatedAt: t3,
  }));
  // Admin can read all staffRoles for recap monitoring
  await assertSucceeds(adminDb.collection("staffRoles").get());
  await assertFails(rtDb.collection("staffRoles").get());
});
