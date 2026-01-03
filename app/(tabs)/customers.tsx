import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { CustomerListItem, useCustomers } from "@/hooks/use-customers";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "new", label: "No jobs" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function formatDate(value?: string | null) {
  if (!value) {
    return "No jobs yet";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (!parts.length) {
    return "?";
  }
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

function CustomerCard({ customer, onPress }: { customer: CustomerListItem; onPress: () => void }) {
  const address = [customer.addressLine1, customer.city].filter(Boolean).join(", ");
  const lastJob = formatDate(customer.lastJobAt);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getInitials(customer.name)}</Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={[styles.textBase, styles.textSemiBold]}>{customer.name}</Text>
          <MaterialIcon name="chevron_right" size={18} color={COLORS.textSoft} />
        </View>
        <Text style={[styles.textSm, styles.textMuted]}>{address || "Address pending"}</Text>
        <View style={styles.cardMetaRow}>
          <Text style={[styles.textXs, styles.textMuted]}>Last job</Text>
          <Text style={[styles.textXs, styles.textSemiBold]}>{lastJob}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function CustomersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { customers, isLoading } = useCustomers();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const filteredCustomers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const base = customers.filter((customer) => {
      if (!normalized) {
        return true;
      }
      const haystack = [
        customer.name,
        customer.email ?? "",
        customer.phone ?? "",
        customer.addressLine1 ?? "",
        customer.city ?? "",
        customer.postalCode ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });

    if (filter === "active") {
      return base.filter((customer) => customer.jobCount > 0);
    }

    if (filter === "new") {
      return base.filter((customer) => customer.jobCount === 0);
    }

    return base;
  }, [customers, filter, query]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Customers</Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.headerButton}>
              <MaterialIcon name="search" size={20} color={COLORS.textMuted} />
            </Pressable>
            <Pressable style={styles.headerButton}>
              <MaterialIcon name="filter_list" size={20} color={COLORS.textMuted} />
            </Pressable>
            <Pressable
              style={[styles.headerButton, styles.headerPrimary]}
              onPress={() => router.push("/customers/new")}
            >
              <MaterialIcon name="add" size={20} color="#ffffff" />
            </Pressable>
          </View>
        </View>
        <View style={styles.searchWrap}>
          <MaterialIcon name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            placeholder="Search customers"
            placeholderTextColor={COLORS.textSoft}
            value={query}
            onChangeText={setQuery}
            style={styles.searchInput}
          />
        </View>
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
                  isActive ? styles.filterChipActive : styles.filterChipIdle,
                ]}
                onPress={() => setFilter(item.key)}
              >
                <Text
                  style={[
                    styles.textSm,
                    styles.textSemiBold,
                    isActive ? styles.filterChipTextActive : styles.filterChipTextIdle,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <ScrollView
        contentContainerStyle={[styles.listContent, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <Text style={[styles.textSm, styles.textMuted, styles.loadingText]}>
            Loading customers…
          </Text>
        ) : null}
        {!isLoading && filteredCustomers.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.textBase, styles.textSemiBold]}>No customers yet</Text>
            <Text style={[styles.textSm, styles.textMuted]}>
              Add your first customer to start scheduling jobs.
            </Text>
          </View>
        ) : null}
        {filteredCustomers.map((customer) => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            onPress={() => router.push(`/customers/${customer.id}`)}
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
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  headerPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.text,
  },
  filterRow: {
    gap: 10,
    paddingBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipIdle: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.divider,
  },
  filterChipTextActive: {
    color: "#ffffff",
  },
  filterChipTextIdle: {
    color: COLORS.textMuted,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  card: {
    flexDirection: "row",
    gap: 14,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.divider,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.blueSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  cardBody: {
    flex: 1,
    gap: 6,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  emptyState: {
    padding: 20,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    gap: 6,
  },
  loadingText: {
    textAlign: "center",
    paddingVertical: 20,
  },
  textBase: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.text,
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
