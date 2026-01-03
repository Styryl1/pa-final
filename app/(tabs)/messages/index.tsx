import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SwipeBlocker } from "@/components/swipe-blocker";
import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";

const FILTERS = [
  { key: "open", label: "Open" },
  { key: "waiting", label: "Waiting" },
  { key: "follow-up", label: "Follow-up" },
  { key: "closed", label: "Closed" },
] as const;
type ThreadStatus = (typeof FILTERS)[number]["key"];

const THREADS: {
  id: string;
  name: string;
  preview: string;
  time: string;
  unread: number;
  status: ThreadStatus;
}[] = [
  {
    id: "thread-1",
    name: "J. de Vries",
    preview: "Thanks! We’ll be home after 14:00.",
    time: "09:12",
    unread: 2,
    status: "open",
  },
  {
    id: "thread-2",
    name: "Van Dijk BV",
    preview: "Invoice received, can we pay next week?",
    time: "Yesterday",
    unread: 0,
    status: "waiting",
  },
  {
    id: "thread-3",
    name: "Mrs. Robinson",
    preview: "The heater is making noise again.",
    time: "Mon",
    unread: 1,
    status: "follow-up",
  },
  {
    id: "thread-4",
    name: "Hoofdstraat 12",
    preview: "No one answered, can we reschedule?",
    time: "Sun",
    unread: 0,
    status: "closed",
  },
];

export default function MessagesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<ThreadStatus>("open");

  const filteredThreads = useMemo(() => {
    return THREADS.filter((thread) => thread.status === filter);
  }, [filter]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Messages</Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.headerButton}>
              <MaterialIcon name="search" size={20} color={COLORS.textMuted} />
            </Pressable>
            <Pressable style={[styles.headerButton, styles.headerPrimary]} onPress={() => {}}>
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
        contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {filteredThreads.map((thread) => (
          <Pressable
            key={thread.id}
            style={styles.threadCard}
            onPress={() =>
              router.push({
                pathname: "/messages/[id]",
                params: { id: thread.id },
              })
            }
          >
            <View style={styles.avatar}>
              <MaterialIcon name="person" size={20} color={COLORS.textMuted} />
            </View>
            <View style={styles.threadBody}>
              <View style={styles.threadHeader}>
                <Text style={styles.threadName}>{thread.name}</Text>
                <Text style={styles.threadTime}>{thread.time}</Text>
              </View>
              <Text style={styles.threadPreview} numberOfLines={1}>
                {thread.preview}
              </Text>
              <View style={styles.threadMeta}>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>{thread.status}</Text>
                </View>
                {thread.unread > 0 ? (
                  <View style={styles.unreadPill}>
                    <Text style={styles.unreadText}>{thread.unread}</Text>
                  </View>
                ) : null}
              </View>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
          </Pressable>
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
  textSm: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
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
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    gap: 12,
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
  threadCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  threadBody: {
    flex: 1,
    gap: 6,
  },
  threadHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  threadName: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.text,
  },
  threadTime: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  threadPreview: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  threadMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.blueSoft,
  },
  tagText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.primary,
    textTransform: "capitalize",
  },
  unreadPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  unreadText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: "#ffffff",
  },
});
