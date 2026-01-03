import { useEffect, useMemo, useState } from "react";

import { hasSupabaseConfig, supabase } from "@/lib/supabase";

export type JobSummary = {
  total: number;
};

export type JobCardData = {
  id: string;
  title: string;
  location: string;
  time: string;
  timeRange?: string;
  status: "in_progress" | "scheduled" | "pending";
  description?: string;
};

const FALLBACK_JOBS_TODAY: JobCardData[] = [
  {
    id: "fallback-1",
    title: "Heater Repair",
    location: "123 Maple St • Mrs. Robinson",
    time: "10:00",
    timeRange: "10:00–12:00",
    status: "in_progress",
    description:
      "Customer reported loud banging noises from the unit. Check thermocouple and pilot assembly.",
  },
  {
    id: "fallback-2",
    title: "Leak Detection",
    location: "400 Main St • Starbucks",
    time: "13:00",
    timeRange: "13:00–15:00",
    status: "scheduled",
    description: "Persistent leak under the main sink in the customer restroom. Bring sealant kit.",
  },
  {
    id: "fallback-3",
    title: "Annual Consultation",
    location: "55 Elm Blvd • John Doe",
    time: "15:30",
    timeRange: "15:30–16:30",
    status: "pending",
  },
  {
    id: "fallback-4",
    title: "Pipe Inspection",
    location: "12 Harbor Rd • Jansen BV",
    time: "17:15",
    timeRange: "17:15–18:15",
    status: "scheduled",
  },
  {
    id: "fallback-5",
    title: "Boiler Flush",
    location: "78 Orchard Ln • Keller",
    time: "18:30",
    timeRange: "18:30–19:30",
    status: "scheduled",
  },
  {
    id: "fallback-6",
    title: "Emergency Callout",
    location: "9 River Walk • N. Jacobs",
    time: "19:15",
    timeRange: "19:15–20:15",
    status: "in_progress",
  },
  {
    id: "fallback-7",
    title: "Radiator Bleed",
    location: "16 Linden Ave • S. Vermeer",
    time: "20:00",
    timeRange: "20:00–21:00",
    status: "scheduled",
  },
  {
    id: "fallback-8",
    title: "Pump Inspection",
    location: "2 Lake View • Hotel Noord",
    time: "21:00",
    timeRange: "21:00–22:00",
    status: "pending",
  },
];

const FALLBACK_JOBS_TOMORROW: JobCardData[] = [
  {
    id: "fallback-9",
    title: "Boiler Service",
    location: "88 Market St • Van Dijk",
    time: "09:30",
    timeRange: "09:30–11:00",
    status: "scheduled",
  },
  {
    id: "fallback-10",
    title: "Drain Cleaning",
    location: "210 River Ln • Bakery 24",
    time: "14:00",
    timeRange: "14:00–15:30",
    status: "pending",
  },
  {
    id: "fallback-11",
    title: "Pipe Replacement",
    location: "22 Canal Rd • De Jong",
    time: "16:30",
    timeRange: "16:30–18:00",
    status: "scheduled",
  },
  {
    id: "fallback-12",
    title: "Water Heater Install",
    location: "401 Pine St • Vink",
    time: "18:00",
    timeRange: "18:00–19:30",
    status: "scheduled",
  },
  {
    id: "fallback-13",
    title: "Shower Cartridge Swap",
    location: "5 Nieuweweg • Koster",
    time: "19:30",
    timeRange: "19:30–20:15",
    status: "scheduled",
  },
  {
    id: "fallback-14",
    title: "Valve Check",
    location: "44 Keizersgracht • Studio 11",
    time: "21:00",
    timeRange: "21:00–22:00",
    status: "pending",
  },
];

const INITIAL_SUMMARY: JobSummary = {
  total: 0,
};

const statusMap: Record<string, JobCardData["status"]> = {
  in_progress: "in_progress",
  scheduled: "scheduled",
  assigned: "scheduled",
  open: "pending",
  completed: "pending",
  canceled: "pending",
};

function formatTime(value?: string | null) {
  if (!value) {
    return "--:--";
  }

  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function useJobs(dayOffset = 0) {
  const [remoteJobs, setRemoteJobs] = useState<JobCardData[] | null>(null);
  const [summary, setSummary] = useState<JobSummary>(INITIAL_SUMMARY);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!supabase) {
        setRemoteJobs(null);
        setSummary(INITIAL_SUMMARY);
        return;
      }

      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset + 1);

      const query = supabase
        .from("jobs")
        .select(
          "id,title,location_line1,location_city,scheduled_start,status,description,customers(name)",
        )
        .gte("scheduled_start", start.toISOString())
        .lt("scheduled_start", end.toISOString())
        .order("scheduled_start", { ascending: true });

      const { data, error } = await query;
      if (error || !data) {
        setRemoteJobs([]);
        setSummary({ total: 0 });
        return;
      }

      const mapped = data.map((job: any) => {
        const customerName = job.customers?.name;
        const locationParts = [job.location_line1, job.location_city, customerName].filter(Boolean);
        return {
          id: job.id,
          title: job.title ?? "Job",
          location: locationParts.length ? locationParts.join(" • ") : "Address pending",
          time: formatTime(job.scheduled_start),
          status: statusMap[job.status] ?? "scheduled",
          description: job.description ?? undefined,
        } as JobCardData;
      });

      setRemoteJobs(mapped);
      setSummary({ total: mapped.length });
    };

    fetchJobs();
  }, [dayOffset]);

  const fallbackJobs = useMemo(() => {
    if (dayOffset === 0) {
      return FALLBACK_JOBS_TODAY;
    }
    if (dayOffset === 1) {
      return FALLBACK_JOBS_TOMORROW;
    }
    return [];
  }, [dayOffset]);

  const jobCards = useMemo(() => {
    if (!hasSupabaseConfig) {
      return fallbackJobs;
    }
    if (remoteJobs && remoteJobs.length > 0) {
      return remoteJobs;
    }
    return __DEV__ ? fallbackJobs : (remoteJobs ?? []);
  }, [fallbackJobs, remoteJobs]);

  const jobSummary = useMemo(() => {
    if (!hasSupabaseConfig) {
      return { total: fallbackJobs.length };
    }
    if (__DEV__ && (!remoteJobs || remoteJobs.length === 0)) {
      return { total: fallbackJobs.length };
    }
    return summary;
  }, [fallbackJobs.length, remoteJobs, summary]);

  return {
    jobCards,
    jobSummary,
  };
}
