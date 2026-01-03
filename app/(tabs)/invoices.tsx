import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { SwipeBlocker } from "@/components/swipe-blocker";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { InvoiceListItem, InvoiceStatus, useInvoices } from "@/hooks/use-invoices";

const FILTERS: { key: "all" | InvoiceStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "sent", label: "Sent" },
  { key: "overdue", label: "Overdue" },
  { key: "paid", label: "Paid" },
];

function formatCurrency(amountCents: number, currency: string) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency }).format(amountCents / 100);
}

function formatDate(value?: string | null) {
  if (!value) {
    return "";
  }
  return new Intl.DateTimeFormat("nl-NL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusMeta(status: InvoiceStatus) {
  switch (status) {
    case "overdue":
      return { label: "Overdue", color: "#dc2626", accent: "#ef4444", chip: "#fee2e2" };
    case "paid":
      return { label: "Paid", color: COLORS.success, accent: COLORS.success, chip: "#dcfce7" };
    case "sent":
      return {
        label: "Sent",
        color: COLORS.primary,
        accent: COLORS.primary,
        chip: COLORS.blueSoft,
      };
    case "draft":
    default:
      return {
        label: "Draft",
        color: COLORS.textMuted,
        accent: COLORS.dividerDark,
        chip: "#f1f5f9",
      };
  }
}

function InvoiceCard({ invoice, onPress }: { invoice: InvoiceListItem; onPress: () => void }) {
  const meta = getStatusMeta(invoice.status);
  const dueLabel = invoice.dueAt ? `Due: ${formatDate(invoice.dueAt)}` : null;
  const issuedLabel = invoice.issuedAt ? formatDate(invoice.issuedAt) : "";

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={[styles.cardAccent, { backgroundColor: meta.accent }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.textXs, styles.textSemiBold, { color: meta.color }]}>
              {meta.label}
            </Text>
            <Text style={[styles.textBase, styles.textSemiBold]}>#{invoice.number}</Text>
          </View>
          <Text style={[styles.textLg, styles.textSemiBold]}>
            {formatCurrency(invoice.amountCents, invoice.currency)}
          </Text>
        </View>
        <View style={styles.cardMeta}>
          <Text style={[styles.textSm, styles.textSemiBold]}>{invoice.customerName}</Text>
          <View style={styles.cardMetaRow}>
            <Text style={[styles.textXs, styles.textMuted]}>{issuedLabel}</Text>
            {dueLabel ? (
              <Text style={[styles.textXs, { color: meta.color }]}>{dueLabel}</Text>
            ) : null}
          </View>
        </View>
        <View style={styles.cardActions}>
          <View style={styles.iconRow}>
            <Pressable style={styles.iconButton}>
              <MaterialIcon name="edit" size={18} color={COLORS.textMuted} />
            </Pressable>
            <Pressable style={styles.iconButton}>
              <MaterialIcon name="visibility" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
          <Pressable
            style={[
              styles.cardCta,
              invoice.status === "overdue" && styles.cardCtaOverdue,
              invoice.status === "draft" && styles.cardCtaDraft,
            ]}
          >
            <MaterialIcon
              name={invoice.status === "draft" ? "send" : "notifications_active"}
              size={16}
              color={invoice.status === "draft" ? COLORS.text : meta.color}
            />
            <Text
              style={[
                styles.textSm,
                styles.textSemiBold,
                invoice.status === "draft" ? styles.textDefault : { color: meta.color },
              ]}
            >
              {invoice.status === "draft" ? "Send" : "Reminder"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

export default function InvoicesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { invoices } = useInvoices();
  const [filter, setFilter] = useState<"all" | InvoiceStatus>("all");

  const filteredInvoices = useMemo(() => {
    if (filter === "all") {
      return invoices;
    }
    return invoices.filter((invoice) => invoice.status === filter);
  }, [filter, invoices]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Invoices</Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.headerButton}>
              <MaterialIcon name="search" size={20} color={COLORS.textMuted} />
            </Pressable>
            <Pressable
              style={[styles.headerButton, styles.headerPrimary]}
              onPress={() => router.push("/invoices/new")}
            >
              <MaterialIcon name="add" size={20} color="#ffffff" />
            </Pressable>
          </View>
        </View>
        <SwipeBlocker>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map((item) => {
              const isActive = item.key === filter;
              return (
                <Pressable
                  key={item.key}
                  style={[
                    styles.filterChip,
                    isActive ? styles.filterChipActive : styles.filterChipInactive,
                  ]}
                  onPress={() => setFilter(item.key)}
                >
                  <Text
                    style={[
                      styles.textSm,
                      styles.textSemiBold,
                      isActive ? styles.filterTextActive : styles.filterTextInactive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </SwipeBlocker>
      </View>

      <ScrollView
        contentContainerStyle={[styles.listContent, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {filteredInvoices.map((invoice) => (
          <InvoiceCard
            key={invoice.id}
            invoice={invoice}
            onPress={() => router.push(`/invoices/${invoice.id}`)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  textBase: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    color: COLORS.text,
  },
  textLg: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.text,
  },
  textSm: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text,
  },
  textXs: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.text,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
  textDefault: {
    color: COLORS.text,
  },
  textOnPrimary: {
    color: "#ffffff",
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    backgroundColor: COLORS.background,
    zIndex: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.6)",
  },
  headerPrimary: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  filterRow: {
    gap: 10,
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },
  filterChipInactive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.divider,
  },
  filterTextActive: {
    color: "#ffffff",
  },
  filterTextInactive: {
    color: COLORS.textMuted,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 140,
    gap: 18,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    overflow: "hidden",
  },
  cardAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  cardBody: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  cardMeta: {
    gap: 6,
  },
  cardMetaRow: {
    flexDirection: "row",
    gap: 10,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 10,
  },
  iconRow: {
    flexDirection: "row",
    gap: 6,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },
  cardCta: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#fee2e2",
  },
  cardCtaOverdue: {
    backgroundColor: "#fee2e2",
  },
  cardCtaDraft: {
    backgroundColor: "#f1f5f9",
  },
});
