import { useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase";

export type CustomerJob = {
  id: string;
  title: string;
  status?: string | null;
  scheduledStart?: string | null;
  location?: string | null;
};

export type CustomerInvoice = {
  id: string;
  number?: string | null;
  status?: string | null;
  totalCents?: number | null;
  currency?: string | null;
  issuedAt?: string | null;
  dueAt?: string | null;
};

export type CustomerNote = {
  id: string;
  body: string;
  createdAt: string;
  jobId?: string | null;
};

export type CustomerDetail = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  city?: string | null;
  postalCode?: string | null;
  notes?: string | null;
};

export function useCustomerDetails(id?: string) {
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [jobs, setJobs] = useState<CustomerJob[]>([]);
  const [invoices, setInvoices] = useState<CustomerInvoice[]>([]);
  const [notes, setNotes] = useState<CustomerNote[]>([]);

  useEffect(() => {
    let active = true;

    const fetchCustomer = async () => {
      if (!supabase || !id) {
        setCustomer(null);
        setJobs([]);
        setInvoices([]);
        setNotes([]);
        return;
      }

      const { data, error } = await supabase
        .from("customers")
        .select("id,name,email,phone,address_line1,city,postal_code,notes")
        .eq("id", id)
        .single();

      if (!active) {
        return;
      }

      if (error || !data) {
        setCustomer(null);
        setJobs([]);
        setInvoices([]);
        setNotes([]);
        return;
      }

      setCustomer({
        id: data.id,
        name: data.name ?? "Customer",
        email: data.email ?? null,
        phone: data.phone ?? null,
        addressLine1: data.address_line1 ?? null,
        city: data.city ?? null,
        postalCode: data.postal_code ?? null,
        notes: data.notes ?? null,
      });

      const { data: jobData } = await supabase
        .from("jobs")
        .select("id,title,status,scheduled_start,location_line1,location_city")
        .eq("customer_id", id)
        .order("scheduled_start", { ascending: false })
        .limit(5);

      if (!active) {
        return;
      }

      const mappedJobs = (jobData ?? []).map((job: any) => ({
        id: job.id,
        title: job.title ?? "Job",
        status: job.status ?? null,
        scheduledStart: job.scheduled_start ?? null,
        location:
          [job.location_line1, job.location_city].filter(Boolean).join(", ") || null,
      }));

      setJobs(mappedJobs);

      const { data: invoiceData } = await supabase
        .from("invoices")
        .select("id,number,status,total_cents,currency,issued_at,due_at")
        .eq("customer_id", id)
        .order("issued_at", { ascending: false })
        .limit(5);

      if (!active) {
        return;
      }

      setInvoices(
        (invoiceData ?? []).map((invoice: any) => ({
          id: invoice.id,
          number: invoice.number ?? null,
          status: invoice.status ?? null,
          totalCents: invoice.total_cents ?? null,
          currency: invoice.currency ?? null,
          issuedAt: invoice.issued_at ?? null,
          dueAt: invoice.due_at ?? null,
        })),
      );

      if (!mappedJobs.length) {
        setNotes([]);
        return;
      }

      const jobIds = mappedJobs.map((job) => job.id);
      const { data: noteData } = await supabase
        .from("job_notes")
        .select("id,body,created_at,job_id")
        .in("job_id", jobIds)
        .order("created_at", { ascending: false })
        .limit(6);

      if (!active) {
        return;
      }

      setNotes(
        (noteData ?? []).map((note: any) => ({
          id: note.id,
          body: note.body ?? "",
          createdAt: note.created_at ?? new Date().toISOString(),
          jobId: note.job_id ?? null,
        })),
      );
    };

    fetchCustomer();

    return () => {
      active = false;
    };
  }, [id]);

  const detail = useMemo(() => customer, [customer]);

  return {
    customer: detail,
    jobs,
    invoices,
    notes,
    isLoading: customer === null && !!id,
  };
}
