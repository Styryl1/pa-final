import { useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase";

export type CustomerListItem = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  city?: string | null;
  postalCode?: string | null;
  lastJobAt?: string | null;
  jobCount: number;
};

function getLatestJobAt(jobs: { scheduled_start?: string | null }[]) {
  let latest: string | null = null;
  for (const job of jobs) {
    if (!job.scheduled_start) {
      continue;
    }
    if (!latest || new Date(job.scheduled_start).getTime() > new Date(latest).getTime()) {
      latest = job.scheduled_start;
    }
  }
  return latest;
}

export function useCustomers() {
  const [remoteCustomers, setRemoteCustomers] = useState<CustomerListItem[] | null>(null);

  useEffect(() => {
    let active = true;

    const fetchCustomers = async () => {
      if (!supabase) {
        setRemoteCustomers([]);
        return;
      }

      const { data, error } = await supabase
        .from("customers")
        .select("id,name,email,phone,address_line1,city,postal_code,jobs(scheduled_start)")
        .order("name", { ascending: true });

      if (!active) {
        return;
      }

      if (error || !data) {
        setRemoteCustomers([]);
        return;
      }

      const mapped = data.map((customer: any) => {
        const jobs = Array.isArray(customer.jobs) ? customer.jobs : [];
        return {
          id: customer.id,
          name: customer.name ?? "Customer",
          email: customer.email ?? null,
          phone: customer.phone ?? null,
          addressLine1: customer.address_line1 ?? null,
          city: customer.city ?? null,
          postalCode: customer.postal_code ?? null,
          lastJobAt: getLatestJobAt(jobs),
          jobCount: jobs.length,
        } as CustomerListItem;
      });

      setRemoteCustomers(mapped);
    };

    fetchCustomers();

    return () => {
      active = false;
    };
  }, []);

  const customers = useMemo(() => remoteCustomers ?? [], [remoteCustomers]);

  return {
    customers,
    isLoading: remoteCustomers === null,
  };
}
