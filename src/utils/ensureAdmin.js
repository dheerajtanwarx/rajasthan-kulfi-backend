import Admin from "../models/Admin.js";

/** Create the default admin from env if none exists yet. */
export async function ensureDefaultAdmin() {
  const count = await Admin.countDocuments();
  if (count > 0) return;

  const email = (process.env.ADMIN_EMAIL || "admin@rajasthankulfi.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "RajasthanKulfi@123";
  const name = process.env.ADMIN_NAME || "Admin";

  const passwordHash = await Admin.hashPassword(password);
  await Admin.create({ name, email, passwordHash });
  console.log(`👤  Default admin created → ${email}`);
}
