import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { InvoiceListItem, InvoiceStatus, useInvoices } from "@/hooks/use-invoices";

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
      return { label: "Overdue", color: "#dc2626", chip: "#fee2e2" };
    case "paid":
      return { label: "Paid", color: COLORS.success, chip: "#dcfce7" };
    case "sent":
      return { label: "Sent", color: COLORS.primary, chip: COLORS.blueSoft };
    case "draft":
    default:
      return { label: "Draft", color: COLORS.textMuted, chip: "#f1f5f9" };
  }
}

function Section({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.sectionCard}>
      <Pressable style={styles.sectionHeader} onPress={() => setOpen((prev) => !prev)}>
        <View style={styles.sectionTitleRow}>
          <MaterialIcon name={icon} size={18} color={COLORS.textMuted} />
          <Text style={[styles.textSm, styles.textSemiBold]}>{title}</Text>
        </View>
        <MaterialIcon
          name="expand_more"
          size={20}
          color={COLORS.textMuted}
          style={[open && styles.sectionChevronOpen]}
        />
      </Pressable>
      {open ? <View style={styles.sectionBody}>{children}</View> : null}
    </View>
  );
}

export default function InvoiceDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const { invoices } = useInvoices();

  const invoice = useMemo<InvoiceListItem | undefined>(() => {
    return invoices.find((item) => item.id === params.id) ?? invoices[0];
  }, [invoices, params.id]);

  if (!invoice) {
    return null;
  }

  const statusMeta = getStatusMeta(invoice.status);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Invoice #{invoice.number}</Text>
        <Pressable style={styles.headerButton}>
          <MaterialIcon name="more_horiz" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <View style={[styles.statusBanner, { backgroundColor: statusMeta.chip }]}>
        <MaterialIcon name="error" size={20} color={statusMeta.color} />
        <View style={styles.statusText}>
          <Text style={[styles.textSm, styles.textSemiBold, { color: statusMeta.color }]}>
            Payment status
          </Text>
          <Text style={[styles.textXs, styles.textMuted]}>
            {statusMeta.label} invoice awaiting customer action.
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.previewBox}>
          <View style={styles.previewOverlay} />
          <Text style={[styles.textSm, styles.textSemiBold]}>Open PDF</Text>
        </Pressable>

        <Section title="Overview" icon="description">
          <View style={styles.detailRow}>
            <Text style={[styles.textSm, styles.textMuted]}>Customer</Text>
            <Text style={[styles.textSm, styles.textSemiBold]}>{invoice.customerName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.textSm, styles.textMuted]}>Invoice date</Text>
            <Text style={[styles.textSm, styles.textSemiBold]}>{formatDate(invoice.issuedAt)}</Text>
          </View>
          {invoice.dueAt ? (
            <View style={styles.detailRow}>
              <Text style={[styles.textSm, styles.textMuted]}>Due date</Text>
              <Text style={[styles.textSm, styles.textSemiBold, { color: statusMeta.color }]}>
                {formatDate(invoice.dueAt)}
              </Text>
            </View>
          ) : null}
          <View style={styles.detailDivider} />
          <View style={styles.detailRow}>
            <Text style={[styles.textSm, styles.textMuted]}>Total</Text>
            <Text style={[styles.textLg, styles.textSemiBold]}>
              {formatCurrency(invoice.amountCents, invoice.currency)}
            </Text>
          </View>
        </Section>

        <Section title="Payment & reminders" icon="payments">
          <View style={styles.paymentLinkCard}>
            <View style={styles.paymentIcon}>
              <MaterialIcon name="link" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.paymentText}>
              <Text style={[styles.textSm, styles.textSemiBold]}>Payment link active</Text>
              <Text style={[styles.textXs, styles.textMuted]}>mollie.com/pay/…</Text>
            </View>
            <Pressable style={styles.copyButton}>
              <MaterialIcon name="content_copy" size={16} color={COLORS.primary} />
            </Pressable>
          </View>

          <View style={styles.timeline}>
            <View style={styles.timelineLine} />
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: COLORS.success }]} />
              <View>
                <Text style={[styles.textSm, styles.textSemiBold]}>Invoice sent</Text>
                <Text style={[styles.textXs, styles.textMuted]}>
                  12 Oct 2023 at 14:30 via email
                </Text>
              </View>
            </View>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: COLORS.dividerDark }]} />
              <View>
                <Text style={[styles.textSm, styles.textSemiBold]}>Draft created</Text>
                <Text style={[styles.textXs, styles.textMuted]}>12 Oct 2023 at 10:15</Text>
              </View>
            </View>
          </View>
        </Section>

        <Section title="Job details" icon="plumbing" defaultOpen={false}>
          <Text style={[styles.textSm, styles.textMuted]}>
            Bathroom leak repair. Replaced pipework and resealed shower base. Includes call-out
            charge and materials.
          </Text>
        </Section>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.bottomBarInner}>
          <Pressable
            style={styles.bottomButtonSecondary}
            onPress={() => router.push(`/invoices/${invoice.id}/edit`)}
          >
            <MaterialIcon name="edit" size={18} color={COLORS.text} />
            <Text style={[styles.textSm, styles.textSemiBold]}>Edit</Text>
          </Pressable>
          <Pressable style={styles.bottomButtonPrimary}>
            <MaterialIcon name="send" size={18} color="#ffffff" />
            <Text style={[styles.textSm, styles.textSemiBold, styles.textOnPrimary]}>
              Send reminder
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  textOnPrimary: {
    color: "#ffffff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    backgroundColor: COLORS.background,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBanner: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    alignItems: "flex-start",
  },
  statusText: {
    flex: 1,
    gap: 2,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 140,
    gap: 16,
  },
  previewBox: {
    height: 180,
    borderRadius: 14,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,23,42,0.06)",
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#f8fafc",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionChevronOpen: {
    transform: [{ rotate: "180deg" }],
  },
  sectionBody: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
  },
  paymentLinkCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
  },
  paymentIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.blueSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  paymentText: {
    flex: 1,
    gap: 2,
  },
  copyButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  timeline: {
    marginTop: 12,
    gap: 16,
    paddingLeft: 20,
  },
  timelineLine: {
    position: "absolute",
    left: 8,
    top: 6,
    bottom: 6,
    width: 2,
    backgroundColor: COLORS.divider,
  },
  timelineItem: {
    flexDirection: "row",
    gap: 12,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: "rgba(242,242,247,0.94)",
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  bottomBarInner: {
    flexDirection: "row",
    gap: 12,
  },
  bottomButtonSecondary: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  bottomButtonPrimary: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
