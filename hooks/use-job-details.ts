import { useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase";

export type JobDetail = {
  id: string;
  title: string;
  address: string;
  startsAt?: string | null;
  endsAt?: string | null;
  status?: string | null;
  priority?: string | null;
  description?: string | null;
  customerName: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
};

const FALLBACK_DETAILS: Record<string, JobDetail> = {
  "fallback-open-1": {
    id: "fallback-open-1",
    title: "Leak under the kitchen sink",
    address: "Keizersgracht 12, Amsterdam",
    startsAt: null,
    endsAt: null,
    status: "unscheduled",
    priority: "urgent",
    description:
      "Customer reports active leak under the bathroom sink. Water may have reached downstairs. Main valve closed by customer.",
    customerName: "J. van der Berg",
    customerPhone: "06 12345678",
    customerEmail: "customer@email.nl",
  },
  "fallback-scheduled-1": {
    id: "fallback-scheduled-1",
    title: "Water softener install",
    address: "Dam 12, Amsterdam",
    startsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    endsAt: new Date(Date.now() + 3.5 * 60 * 60 * 1000).toISOString(),
    status: "scheduled",
    priority: "regular",
    description:
      "Install and test new water softener. Confirm inlet/outlet placement and flush system.",
    customerName: "Van Dijk BV",
    customerPhone: "06 87654321",
    customerEmail: "office@vandijk.nl",
  },
};

function mapPriority(priority?: string | null) {
  if (priority === "urgent" || priority === "high") {
    return "urgent";
  }
  return priority ?? null;
}

function getFallback(id?: string) {
  if (id && FALLBACK_DETAILS[id]) {
    return FALLBACK_DETAILS[id];
  }
  return Object.values(FALLBACK_DETAILS)[0];
}

export function useJobDetails(id?: string) {
  const [job, setJob] = useState<JobDetail | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      if (!supabase || !id) {
        setJob(getFallback(id));
        return;
      }

      const { data, error } = await supabase
        .from("jobs")
        .select(
          "id,title,location_line1,location_city,location_postal_code,scheduled_start,scheduled_end,status,urgency,description,customers(name,phone,email)",
        )
        .eq("id", id)
        .single();

      if (error || !data) {
        setJob(getFallback(id));
        return;
      }

      const customer = Array.isArray(data.customers)
        ? (data.customers[0] ?? {})
        : (data.customers ?? {});

      setJob({
        id: data.id,
        title: data.title ?? "Job",
        address:
          [data.location_line1, data.location_city, data.location_postal_code]
            .filter(Boolean)
            .join(", ") || "Address pending",
        startsAt: data.scheduled_start ?? null,
        endsAt: data.scheduled_end ?? null,
        status: data.status ?? null,
        priority: mapPriority(data.urgency),
        description: data.description ?? null,
        customerName: customer.name ?? "Unknown customer",
        customerPhone: customer.phone ?? null,
        customerEmail: customer.email ?? null,
      });
    };

    fetchJob();
  }, [id]);

  const detail = useMemo(() => job ?? getFallback(id), [job, id]);

  return {
    job: detail,
  };
}
