import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { useCustomerDetails } from "@/hooks/use-customer-details";

function formatDate(value?: string | null) {
  if (!value) {
    return "";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value?: string | null) {
  if (!value) {
    return "Unscheduled";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

function formatCurrency(amountCents?: number | null, currency?: string | null) {
  if (!amountCents) {
    return "€0.00";
  }
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: currency ?? "EUR",
  }).format(amountCents / 100);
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

export default function CustomerDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const { customer, jobs, invoices, notes, isLoading } = useCustomerDetails(params.id);

  const address = useMemo(() => {
    if (!customer) {
      return "";
    }
    return [customer.addressLine1, customer.city, customer.postalCode].filter(Boolean).join(", ");
  }, [customer]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{customer?.name ?? "Customer"}</Text>
        <Pressable
          style={styles.headerButton}
          onPress={() => router.push(`/customers/${customer?.id ?? ""}/edit`)}
        >
          <MaterialIcon name="edit" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <Text style={[styles.textSm, styles.textMuted, styles.loadingText]}>
            Loading customer…
          </Text>
        ) : null}

        {customer ? (
          <View style={styles.heroCard}>
            <View style={styles.heroGlow} />
            <View style={styles.heroTop}>
              <Text style={styles.heroTitle}>{customer.name}</Text>
              <Text style={[styles.textSm, styles.textMuted]}>{address || "Address pending"}</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroRows}>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <MaterialIcon name="person" size={20} color={COLORS.text} />
                </View>
                <View style={styles.infoText}>
                  <Text style={[styles.textXs, styles.textMuted]}>Contact</Text>
                  <Text style={[styles.textSm, styles.textSemiBold]}>
                    {customer.phone ?? "No phone on file"}
                  </Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <MaterialIcon name="mail" size={20} color={COLORS.text} />
                </View>
                <View style={styles.infoText}>
                  <Text style={[styles.textXs, styles.textMuted]}>Email</Text>
                  <Text style={[styles.textSm, styles.textSemiBold]}>
                    {customer.email ?? "No email on file"}
                  </Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <MaterialIcon name="location_on" size={20} color={COLORS.text} />
                </View>
                <View style={styles.infoText}>
                  <Text style={[styles.textXs, styles.textMuted]}>Address</Text>
                  <Text style={[styles.textSm, styles.textSemiBold]}>
                    {address || "Address pending"}
                  </Text>
                </View>
                <Pressable style={styles.infoAction}>
                  <MaterialIcon name="directions" size={20} color="#ffffff" />
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        <Section title="Contact" icon="contact_phone">
          <View style={styles.contactGrid}>
            <Pressable style={styles.contactCard}>
              <View style={styles.contactIconPrimary}>
                <MaterialIcon name="call" size={20} color="#ffffff" />
              </View>
              <Text style={[styles.textSm, styles.textSemiBold]}>Call</Text>
              <Text style={[styles.textXs, styles.textMuted]}>
                {customer?.phone ?? "Add phone"}
              </Text>
            </Pressable>
            <Pressable style={styles.contactCard}>
              <View style={styles.contactIconSecondary}>
                <MaterialIcon name="mail" size={20} color={COLORS.text} />
              </View>
              <Text style={[styles.textSm, styles.textSemiBold]}>Email</Text>
              <Text style={[styles.textXs, styles.textMuted]}>
                {customer?.email ?? "Add email"}
              </Text>
            </Pressable>
          </View>
        </Section>

        <Section title="Recent jobs" icon="work">
          <View style={styles.listStack}>
            {jobs.length === 0 ? (
              <Text style={[styles.textSm, styles.textMuted]}>No jobs yet.</Text>
            ) : null}
            {jobs.map((job) => (
              <Pressable
                key={job.id}
                style={styles.rowCard}
                onPress={() => router.push(`/jobs/${job.id}`)}
              >
                <View style={styles.rowLeft}>
                  <Text style={[styles.textSm, styles.textSemiBold]}>{job.title}</Text>
                  <Text style={[styles.textXs, styles.textMuted]}>
                    {job.location ?? "Address pending"}
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text style={[styles.textXs, styles.textMuted]}>
                    {formatDateTime(job.scheduledStart)}
                  </Text>
                  <Text style={[styles.textXs, styles.textSemiBold]}>{job.status ?? "Open"}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Section>

        <Section title="Invoices" icon="receipt_long">
          <View style={styles.listStack}>
            {invoices.length === 0 ? (
              <Text style={[styles.textSm, styles.textMuted]}>No invoices yet.</Text>
            ) : null}
            {invoices.map((invoice) => (
              <View key={invoice.id} style={styles.rowCard}>
                <View style={styles.rowLeft}>
                  <Text style={[styles.textSm, styles.textSemiBold]}>#{invoice.number ?? "—"}</Text>
                  <Text style={[styles.textXs, styles.textMuted]}>
                    {formatDate(invoice.issuedAt)}
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text style={[styles.textSm, styles.textSemiBold]}>
                    {formatCurrency(invoice.totalCents, invoice.currency)}
                  </Text>
                  <Text style={[styles.textXs, styles.textMuted]}>{invoice.status ?? "draft"}</Text>
                </View>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Notes" icon="notes">
          <View style={styles.listStack}>
            {notes.length === 0 ? (
              <Text style={[styles.textSm, styles.textMuted]}>No notes yet.</Text>
            ) : null}
            {notes.map((note) => (
              <View key={note.id} style={styles.noteCard}>
                <Text style={[styles.textSm, styles.textMuted]}>{formatDate(note.createdAt)}</Text>
                <Text style={[styles.textSm, styles.textSemiBold]}>{note.body}</Text>
              </View>
            ))}
          </View>
        </Section>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <Pressable style={styles.footerButtonSecondary}>
          <MaterialIcon name="chat" size={18} color={COLORS.text} />
          <Text style={[styles.textSm, styles.textSemiBold]}>Message</Text>
        </Pressable>
        <Pressable style={styles.footerButtonSecondary}>
          <MaterialIcon name="call" size={18} color={COLORS.text} />
          <Text style={[styles.textSm, styles.textSemiBold]}>Call</Text>
        </Pressable>
        <Pressable
          style={styles.footerButtonPrimary}
          onPress={() =>
            router.push(
              customer ? (`/jobs/new?customerId=${customer.id}` as never) : ("/jobs/new" as never),
            )
          }
        >
          <MaterialIcon name="add" size={18} color="#ffffff" />
          <Text style={[styles.textSm, styles.textSemiBold, { color: "#ffffff" }]}>New Job</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  heroGlow: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(25, 127, 230, 0.15)",
    top: -80,
    right: -80,
  },
  heroTop: {
    gap: 6,
  },
  heroTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  heroDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 16,
  },
  heroRows: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  infoAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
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
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  contactGrid: {
    flexDirection: "row",
    gap: 12,
  },
  contactCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    gap: 6,
  },
  contactIconPrimary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  contactIconSecondary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
  },
  listStack: {
    gap: 10,
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
  },
  rowLeft: {
    flex: 1,
    gap: 4,
  },
  rowRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  noteCard: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    gap: 6,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: "rgba(255,255,255,0.98)",
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  footerButtonSecondary: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  footerButtonPrimary: {
    flex: 1.3,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  loadingText: {
    textAlign: "center",
    paddingVertical: 20,
  },
  textSm: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.text,
  },
  textXs: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.text,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
});
