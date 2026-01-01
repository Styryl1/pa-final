import { useEffect, useMemo, useState } from "react";

import { hasSupabaseConfig, supabase } from "@/lib/supabase";

export type InvoiceStatus = "draft" | "sent" | "overdue" | "paid";

export type InvoiceListItem = {
  id: string;
  number: string;
  customerName: string;
  amountCents: number;
  currency: string;
  status: InvoiceStatus;
  issuedAt?: string | null;
  dueAt?: string | null;
};

const FALLBACK_INVOICES: InvoiceListItem[] = [
  {
    id: "inv-1",
    number: "2024-089",
    customerName: "Mrs. de Vries",
    amountCents: 45000,
    currency: "EUR",
    status: "overdue",
    issuedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    dueAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "inv-2",
    number: "2024-090",
    customerName: "Jansen Plumbing BV",
    amountCents: 125050,
    currency: "EUR",
    status: "paid",
    issuedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "inv-3",
    number: "2024-091",
    customerName: "Bakker Family",
    amountCents: 8500,
    currency: "EUR",
    status: "draft",
    issuedAt: new Date().toISOString(),
  },
  {
    id: "inv-4",
    number: "2024-092",
    customerName: "Hotel Noord",
    amountCents: 32000,
    currency: "EUR",
    status: "sent",
    issuedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const statusMap: Record<string, InvoiceStatus> = {
  draft: "draft",
  sent: "sent",
  overdue: "overdue",
  paid: "paid",
  void: "draft",
};

function getAmountCents(invoice: any) {
  if (typeof invoice.total_cents === "number") {
    return invoice.total_cents;
  }

  if (typeof invoice.total_cents === "string" && invoice.total_cents) {
    const parsed = Number.parseFloat(invoice.total_cents);
    return Number.isNaN(parsed) ? 0 : Math.round(parsed);
  }
  return 0;
}

export function useInvoices() {
  const [remoteInvoices, setRemoteInvoices] = useState<InvoiceListItem[] | null>(null);

  useEffect(() => {
    const fetchInvoices = async () => {
      if (!supabase) {
        return;
      }

      const { data, error } = await supabase
        .from("invoices")
        .select("id,number,total_cents,status,issued_at,due_at,currency,customers(name)")
        .order("issued_at", { ascending: false });
      if (error || !data) {
        setRemoteInvoices([]);
        return;
      }

      const mapped = data.map((invoice: any) => {
        const customer = Array.isArray(invoice.customers)
          ? (invoice.customers[0] ?? {})
          : (invoice.customers ?? {});
        return {
          id: invoice.id,
          number: invoice.number ?? "—",
          customerName: customer.name ?? "Unknown customer",
          amountCents: getAmountCents(invoice),
          currency: invoice.currency ?? "EUR",
          status: statusMap[invoice.status] ?? "sent",
          issuedAt: invoice.issued_at ?? null,
          dueAt: invoice.due_at ?? null,
        };
      });

      setRemoteInvoices(mapped);
    };

    fetchInvoices();
  }, []);

  const invoices = useMemo(() => {
    if (!hasSupabaseConfig) {
      return FALLBACK_INVOICES;
    }
    return remoteInvoices ?? [];
  }, [remoteInvoices]);

  return {
    invoices,
  };
}
