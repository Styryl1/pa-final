import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, "../.env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...rest] = trimmed.split("=");
    if (process.env[key] !== undefined) continue;
    process.env[key] = rest.join("=");
  }
}

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY");
  process.exit(1);
}

const email = process.env.SEED_EMAIL ?? "jordan.catterall@gmail.com";
const password = process.env.SEED_PASSWORD ?? "testertje123";
const orgName = process.env.SEED_ORG_NAME ?? "Demo Plumbing BV";
const orgSlug = process.env.SEED_ORG_SLUG ?? "demo-plumbing";

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  db: { schema: "api" },
});

const addHours = (date, hours) => new Date(date.getTime() + hours * 60 * 60 * 1000);

async function ensureSession() {
  let { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error && data?.user) return data;

  const signUp = await supabase.auth.signUp({ email, password });
  if (signUp.error) throw signUp.error;
  if (!signUp.data.session) {
    throw new Error(
      "Sign-up succeeded but no session returned. Email confirmation is probably enabled. Disable email confirmation temporarily or create the user in Supabase Auth manually.",
    );
  }
  return signUp.data;
}

async function getOrCreateOrg(userId) {
  const { data: memberships, error } = await supabase
    .from("org_members")
    .select("org_id, role")
    .limit(1);
  if (error) throw error;
  if (memberships?.length) return memberships[0].org_id;

  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .insert({ name: orgName, slug: orgSlug })
    .select("id")
    .single();
  if (orgError) throw orgError;

  const { error: memberError } = await supabase.from("org_members").insert({
    org_id: org.id,
    user_id: userId,
    role: "owner",
  });
  if (memberError) throw memberError;

  return org.id;
}

async function seedData(orgId, userId) {
  const customersPayload = [
    {
      org_id: orgId,
      name: "J. van der Berg",
      email: "j.vdberg@example.com",
      phone: "+31612345678",
      address_line1: "Keizersgracht 12",
      city: "Amsterdam",
      postal_code: "1015 CR",
    },
    {
      org_id: orgId,
      name: "Kantoor Centrum B.V.",
      email: "office@centrum.example.com",
      phone: "+31201234567",
      address_line1: "Damrak 45",
      city: "Amsterdam",
      postal_code: "1012 LP",
    },
    {
      org_id: orgId,
      name: "Fam. de Vries",
      email: "devries@example.com",
      phone: "+31687654321",
      address_line1: "Prinsengracht 201",
      city: "Amsterdam",
      postal_code: "1016 HT",
    },
  ];

  const { data: customers, error: customersError } = await supabase
    .from("customers")
    .insert(customersPayload)
    .select();
  if (customersError) throw customersError;

  const now = new Date();
  const jobsPayload = [
    {
      org_id: orgId,
      customer_id: customers[0].id,
      title: "Leak under sink",
      description: "Urgent leak under kitchen sink. Bring sealant kit.",
      status: "scheduled",
      urgency: "urgent",
      scheduled_start: addHours(now, 2).toISOString(),
      scheduled_end: addHours(now, 3).toISOString(),
      location_line1: "Keizersgracht 12",
      location_city: "Amsterdam",
      location_postal_code: "1015 CR",
      assigned_user_id: userId,
    },
    {
      org_id: orgId,
      customer_id: customers[1].id,
      title: "Install water softener",
      description: "Scheduled installation with access codes provided.",
      status: "assigned",
      urgency: "normal",
      scheduled_start: addHours(now, 5).toISOString(),
      scheduled_end: addHours(now, 7).toISOString(),
      location_line1: "Damrak 45",
      location_city: "Amsterdam",
      location_postal_code: "1012 LP",
      assigned_user_id: userId,
    },
    {
      org_id: orgId,
      customer_id: customers[2].id,
      title: "Boiler inspection",
      description: "Annual boiler inspection and maintenance.",
      status: "open",
      urgency: "normal",
      location_line1: "Prinsengracht 201",
      location_city: "Amsterdam",
      location_postal_code: "1016 HT",
    },
    {
      org_id: orgId,
      customer_id: customers[2].id,
      title: "Bathroom leak repair",
      description: "Water damage reported, investigate source.",
      status: "in_progress",
      urgency: "high",
      scheduled_start: addHours(now, -1).toISOString(),
      scheduled_end: addHours(now, 1).toISOString(),
      location_line1: "Prinsengracht 201",
      location_city: "Amsterdam",
      location_postal_code: "1016 HT",
      assigned_user_id: userId,
    },
    {
      org_id: orgId,
      customer_id: customers[0].id,
      title: "Radiator replacement",
      description: "Replace bedroom radiator and test system pressure.",
      status: "completed",
      urgency: "normal",
      scheduled_start: addHours(now, -26).toISOString(),
      scheduled_end: addHours(now, -25).toISOString(),
      location_line1: "Keizersgracht 12",
      location_city: "Amsterdam",
      location_postal_code: "1015 CR",
      assigned_user_id: userId,
    },
  ];

  const { data: jobs, error: jobsError } = await supabase.from("jobs").insert(jobsPayload).select();
  if (jobsError) throw jobsError;

  const invoicesPayload = [
    {
      org_id: orgId,
      job_id: jobs[4].id,
      customer_id: customers[0].id,
      number: "INV-1001",
      status: "overdue",
      total_cents: 45000,
      currency: "EUR",
      issued_at: new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10),
      due_at: new Date(now.getTime() - 3 * 86400000).toISOString().slice(0, 10),
    },
    {
      org_id: orgId,
      job_id: jobs[1].id,
      customer_id: customers[1].id,
      number: "INV-1002",
      status: "paid",
      total_cents: 125050,
      currency: "EUR",
      issued_at: new Date(now.getTime() - 10 * 86400000).toISOString().slice(0, 10),
      due_at: new Date(now.getTime() - 2 * 86400000).toISOString().slice(0, 10),
      paid_at: new Date(now.getTime() - 1 * 86400000).toISOString(),
    },
    {
      org_id: orgId,
      job_id: jobs[2].id,
      customer_id: customers[2].id,
      number: "INV-1003",
      status: "draft",
      total_cents: 8500,
      currency: "EUR",
      issued_at: new Date(now.getTime()).toISOString().slice(0, 10),
      due_at: new Date(now.getTime() + 14 * 86400000).toISOString().slice(0, 10),
    },
  ];

  const { data: invoices, error: invoicesError } = await supabase
    .from("invoices")
    .insert(invoicesPayload)
    .select();
  if (invoicesError) throw invoicesError;

  const invoiceLinesPayload = [
    {
      org_id: orgId,
      invoice_id: invoices[0].id,
      description: "Leak repair labor",
      quantity: 2,
      unit_price_cents: 15000,
      total_cents: 30000,
    },
    {
      org_id: orgId,
      invoice_id: invoices[0].id,
      description: "Parts and materials",
      quantity: 1,
      unit_price_cents: 15000,
      total_cents: 15000,
    },
  ];

  const { error: linesError } = await supabase.from("invoice_lines").insert(invoiceLinesPayload);
  if (linesError) throw linesError;

  const { error: eventsError } = await supabase.from("job_events").insert([
    {
      org_id: orgId,
      job_id: jobs[0].id,
      event_type: "status_change",
      payload: { from: "open", to: "scheduled" },
      created_by: userId,
    },
    {
      org_id: orgId,
      job_id: jobs[3].id,
      event_type: "status_change",
      payload: { from: "scheduled", to: "in_progress" },
      created_by: userId,
    },
  ]);
  if (eventsError) throw eventsError;

  const { error: notesError } = await supabase.from("job_notes").insert([
    {
      org_id: orgId,
      job_id: jobs[0].id,
      body: "Customer confirmed access code and parking instructions.",
      created_by: userId,
    },
    {
      org_id: orgId,
      job_id: jobs[3].id,
      body: "Bring spare thermocouple kit.",
      created_by: userId,
    },
  ]);
  if (notesError) throw notesError;
}

async function main() {
  const sessionData = await ensureSession();
  const userId = sessionData.user?.id;
  if (!userId) throw new Error("No user id returned from auth.");

  const orgId = await getOrCreateOrg(userId);
  await seedData(orgId, userId);

  console.log("Seed complete:", { userId, orgId, email });
}

main().catch((error) => {
  console.error("Seed failed:", error.message ?? error);
  process.exit(1);
});
