import { useEffect, useMemo, useState } from "react";

import { hasSupabaseConfig, supabase } from "@/lib/supabase";

export type JobCategory = "open" | "scheduled" | "completed_invoice" | "unpaid" | "paid";

export type JobListItem = {
  id: string;
  title: string;
  customerName: string;
  address: string;
  startsAt?: string | null;
  status?: string | null;
  priority?: "urgent" | "regular";
};

const FALLBACK_JOBS: JobListItem[] = [
  {
    id: "fallback-open-1",
    title: "Leak under the kitchen sink",
    customerName: "J. van der Berg",
    address: "Keizersgracht 12, Amsterdam",
    startsAt: null,
    status: "open",
    priority: "urgent",
  },
  {
    id: "fallback-open-2",
    title: "Water softener installation",
    customerName: "Office Centrum B.V.",
    address: "Damrak 45, Amsterdam",
    startsAt: null,
    status: "open",
    priority: "regular",
  },
  {
    id: "fallback-open-3",
    title: "Unscheduled boiler inspection",
    customerName: "Fam. de Vries",
    address: "Prinsengracht 201, Amsterdam",
    startsAt: null,
    status: "open",
    priority: "regular",
  },
  {
    id: "fallback-open-4",
    title: "Bathroom leak trace",
    customerName: "K. Blom",
    address: "Herengracht 88, Amsterdam",
    startsAt: null,
    status: "open",
    priority: "regular",
  },
  {
    id: "fallback-open-5",
    title: "Emergency heater shutdown",
    customerName: "M. Smit",
    address: "Lijnbaansgracht 12, Amsterdam",
    startsAt: null,
    status: "open",
    priority: "urgent",
  },
  {
    id: "fallback-open-6",
    title: "Unscheduled pipe check",
    customerName: "A. Visser",
    address: "Rozengracht 214, Amsterdam",
    startsAt: null,
    status: "open",
    priority: "regular",
  },
  {
    id: "fallback-scheduled-1",
    title: "Water softener install",
    customerName: "Van Dijk BV",
    address: "Dam 12, Amsterdam",
    startsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    status: "scheduled",
    priority: "regular",
  },
  {
    id: "fallback-scheduled-2",
    title: "Boiler service",
    customerName: "E. Janssen",
    address: "Brouwersgracht 120, Amsterdam",
    startsAt: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    status: "scheduled",
    priority: "regular",
  },
  {
    id: "fallback-scheduled-3",
    title: "Radiator pressure check",
    customerName: "L. de Wit",
    address: "Rozengracht 44, Amsterdam",
    startsAt: new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString(),
    status: "scheduled",
    priority: "regular",
  },
  {
    id: "fallback-scheduled-4",
    title: "Urgent heater repair",
    customerName: "P. Bos",
    address: "Singel 10, Amsterdam",
    startsAt: new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString(),
    status: "in_progress",
    priority: "urgent",
  },
  {
    id: "fallback-complete-1",
    title: "Radiator replacement",
    customerName: "L. Peters",
    address: "Nieuwmarkt 18, Amsterdam",
    startsAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "completed",
    priority: "regular",
  },
  {
    id: "fallback-complete-2",
    title: "Kitchen tap swap",
    customerName: "N. Brouwer",
    address: "Singel 203, Amsterdam",
    startsAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "completed",
    priority: "regular",
  },
  {
    id: "fallback-unpaid-1",
    title: "Drain cleaning follow-up",
    customerName: "Bakery 24",
    address: "Kalverstraat 92, Amsterdam",
    startsAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "sent",
    priority: "regular",
  },
  {
    id: "fallback-unpaid-2",
    title: "Valve replacement",
    customerName: "Hotel Noord",
    address: "Leidseplein 10, Amsterdam",
    startsAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "overdue",
    priority: "regular",
  },
  {
    id: "fallback-paid-1",
    title: "Annual heater service",
    customerName: "S. Moen",
    address: "Weteringschans 62, Amsterdam",
    startsAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    status: "paid",
    priority: "regular",
  },
  {
    id: "fallback-paid-2",
    title: "Toilet seal repair",
    customerName: "P. Vermeer",
    address: "Jordaan 32, Amsterdam",
    startsAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: "paid",
    priority: "regular",
  },
];

const statusCategoryMap: Record<string, JobCategory> = {
  open: "open",
  scheduled: "scheduled",
  assigned: "scheduled",
  in_progress: "scheduled",
  completed: "completed_invoice",
  canceled: "completed_invoice",
  sent: "unpaid",
  overdue: "unpaid",
  paid: "paid",
  draft: "completed_invoice",
};

const jobStatusFilters: Record<JobCategory, string[]> = {
  open: ["open"],
  scheduled: ["scheduled", "assigned", "in_progress"],
  completed_invoice: ["completed", "canceled"],
  unpaid: [],
  paid: [],
};

const invoiceStatusFilters: Record<"unpaid" | "paid", string[]> = {
  unpaid: ["sent", "overdue"],
  paid: ["paid"],
};

function categorizeStatus(status?: string | null): JobCategory {
  if (!status) {
    return "open";
  }
  return statusCategoryMap[status] ?? "open";
}

function mapPriority(priority?: string | null): JobListItem["priority"] {
  if (priority === "urgent" || priority === "high") {
    return "urgent";
  }
  return "regular";
}

function invoiceStatusRank(status?: string | null) {
  if (status === "overdue") {
    return 2;
  }
  if (status === "sent") {
    return 1;
  }
  if (status === "paid") {
    return 1;
  }
  return 0;
}

export function useJobsList(category: JobCategory) {
  const [remoteJobs, setRemoteJobs] = useState<JobListItem[] | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!supabase) {
        return;
      }

      setRemoteJobs(null);

      if (category === "unpaid" || category === "paid") {
        const { data, error } = await supabase
          .from("invoices")
          .select(
            "id,status,issued_at,customers(name),jobs(id,title,location_line1,location_city,location_postal_code,scheduled_start,status,urgency)",
          )
          .in("status", invoiceStatusFilters[category])
          .order("issued_at", { ascending: false });

        if (error || !data) {
          setRemoteJobs([]);
          return;
        }

        const mapped = data.flatMap((invoice: any) => {
          const job = Array.isArray(invoice.jobs) ? (invoice.jobs[0] ?? null) : invoice.jobs;
          if (!job) {
            return [];
          }
          const customer = Array.isArray(invoice.customers)
            ? (invoice.customers[0] ?? {})
            : (invoice.customers ?? {});

          return [
            {
              id: job.id,
              title: job.title ?? "Job",
              customerName: customer.name ?? "Unknown customer",
              address:
                [job.location_line1, job.location_city].filter(Boolean).join(", ") ||
                "Address pending",
              startsAt: job.scheduled_start ?? null,
              status: invoice.status ?? "sent",
              priority: mapPriority(job.urgency),
            } as JobListItem,
          ];
        });

        const deduped = Object.values(
          mapped.reduce<Record<string, JobListItem>>((acc, job) => {
            const existing = acc[job.id];
            if (!existing || invoiceStatusRank(job.status) > invoiceStatusRank(existing.status)) {
              acc[job.id] = job;
            }
            return acc;
          }, {}),
        );

        setRemoteJobs(deduped);
        return;
      }

      const statusFilter = jobStatusFilters[category] ?? [];
      const { data, error } = await supabase
        .from("jobs")
        .select(
          "id,title,location_line1,location_city,location_postal_code,scheduled_start,status,urgency,customers(name)",
        )
        .in("status", statusFilter)
        .order("scheduled_start", { ascending: true, nullsFirst: true });

      if (error || !data) {
        setRemoteJobs([]);
        return;
      }

      const mapped = data.map((job: any) => {
        const customer = Array.isArray(job.customers)
          ? (job.customers[0] ?? {})
          : (job.customers ?? {});
        return {
          id: job.id,
          title: job.title ?? "Job",
          customerName: customer.name ?? "Unknown customer",
          address:
            [job.location_line1, job.location_city].filter(Boolean).join(", ") || "Address pending",
          startsAt: job.scheduled_start ?? null,
          status: job.status ?? null,
          priority: mapPriority(job.urgency),
        } as JobListItem;
      });

      mapped.sort((a, b) => {
        if (!a.startsAt && b.startsAt) {
          return -1;
        }
        if (a.startsAt && !b.startsAt) {
          return 1;
        }
        if (!a.startsAt && !b.startsAt) {
          return 0;
        }
        return new Date(a.startsAt ?? 0).getTime() - new Date(b.startsAt ?? 0).getTime();
      });

      setRemoteJobs(mapped);
    };

    fetchJobs();
  }, [category]);

  const baseJobs = useMemo(() => {
    if (!hasSupabaseConfig) {
      return FALLBACK_JOBS;
    }
    return remoteJobs ?? [];
  }, [remoteJobs]);

  const filteredJobs = useMemo(() => {
    return baseJobs.filter((job) => categorizeStatus(job.status) === category);
  }, [baseJobs, category]);

  return {
    jobs: filteredJobs,
    isLoading: hasSupabaseConfig && remoteJobs === null,
  };
}
