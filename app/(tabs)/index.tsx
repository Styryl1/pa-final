import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  type GestureResponderHandlers,
  Keyboard,
  Platform,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FloatingNav } from "@/components/floating-nav";
import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { useChatMessages } from "@/hooks/use-chat-messages";
import { JobCardData, JobSummary, useJobs } from "@/hooks/use-jobs";

const AVATAR_ONE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAtd0fvRQkLzywU-s9tZKfcJEX_e1TBnaYm9_X3qBOExhH9Nr6ovmr58AIHBDGU3WCjJz3cGLiq03hDx5gNPKpkqGpVgVax2n3um2gfytl8ptOyEUQFoQ1eaB2YbDESTWolwZ3x_2f2OaioUloC2PyoXcjj6gSyq0gPOKD24u1B4r8nrdPrKMQlG1u3ZrNq61_vAPzuoM4lgY0fmVbqyd2FYV7xZ0hOPp_EggIjofpBRXvH2GC1X-uA3i2L684aBuZQcYSVrNajwZJx";
const AVATAR_TWO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBSiR3ZbHOE4dCmeWo5gznoShRSp8596gPf3IknvYSgX8l2msUdByc-oY_ajDH9RqZ4rbbjmZ-yF9rOsRBlMMZ4VdvBPKIBuMowjFcxW3wWsZgTXQPt8sm4anVZs2NmaUAETH5voq-MH0n-7lOpEB1EwX9piacGLHpGqYOIiPC9UjPO2iw45qR0w1xqq7DcHO2k1HUqdlxvIo0dF8w1wWqE141o1X3DMYPk_xGKjLauJRrauC1IIJuEGJq3brk34BERAYrkD_It3tZj";

const SAMPLE_MESSAGES = [
  {
    id: "ai-1",
    role: "assistant",
    name: "Business Assistant",
    avatar: AVATAR_ONE,
    text: "Good morning, Mike. You have 4 jobs today. The first one is a heater repair at 123 Maple St. Do you need the parts list?",
  },
  {
    id: "user-1",
    role: "user",
    text: "Yes, show me the list.",
    meta: "Read 9:42 AM",
  },
  {
    id: "ai-2",
    role: "assistant",
    name: "Business Assistant",
    avatar: AVATAR_TWO,
    text: "Here is the parts list for the AO Smith model.",
    checklist: true,
  },
];

function GlassPanel({ children, style }: { children: React.ReactNode; style?: object }) {
  return (
    <BlurView intensity={28} tint="light" style={[styles.glassPanel, style]}>
      {children}
    </BlurView>
  );
}

function Checklist() {
  const [items, setItems] = useState({
    thermocouple: true,
    pilot: false,
  });

  const toggle = (key: keyof typeof items) => setItems((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <View style={styles.checklistCard}>
      <View style={styles.checklistHeader}>
        <MaterialIcon name="inventory_2" size={16} color={COLORS.primary} />
        <Text style={[styles.textXs, styles.textSemiBold, styles.textMuted, styles.uppercase]}>
          Parts Required
        </Text>
      </View>
      <View style={styles.checklistBody}>
        <Pressable style={styles.checkRow} onPress={() => toggle("thermocouple")}>
          <View style={[styles.checkbox, items.thermocouple && styles.checkboxChecked]}>
            {items.thermocouple ? (
              <MaterialIcon name="check" size={16} color={COLORS.primary} />
            ) : null}
          </View>
          <Text style={[styles.textBase, styles.textDefault]}>Thermocouple</Text>
        </Pressable>
        <View style={styles.checkDivider} />
        <Pressable style={styles.checkRow} onPress={() => toggle("pilot")}>
          <View style={[styles.checkbox, items.pilot && styles.checkboxChecked]}>
            {items.pilot ? <MaterialIcon name="check" size={16} color={COLORS.primary} /> : null}
          </View>
          <Text style={[styles.textBase, styles.textDefault]}>Pilot Assembly</Text>
        </Pressable>
      </View>
      <View style={styles.checklistFooter}>
        <Pressable>
          <Text style={[styles.textSm, styles.textSemiBold, styles.primaryText]}>
            Check Inventory
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function ChatArea({ dimmed }: { dimmed: boolean }) {
  const insets = useSafeAreaInsets();
  const { messages } = useChatMessages();
  const displayMessages = messages.length ? messages : SAMPLE_MESSAGES;

  return (
    <ScrollView
      style={[styles.chatScroll, dimmed && styles.chatDimmed]}
      contentContainerStyle={[
        styles.chatContent,
        {
          paddingTop: insets.top + 110,
          paddingBottom: 320,
        },
      ]}
      showsVerticalScrollIndicator={false}
      pointerEvents={dimmed ? "none" : "auto"}
    >
      <View style={styles.dateDivider}>
        <Text style={[styles.textXs, styles.textSemiBold, styles.textSoft, styles.uppercase]}>
          Today, 9:41 AM
        </Text>
      </View>

      {displayMessages.map((message) => {
        if (message.role === "user") {
          return (
            <View key={message.id} style={styles.userMessageRow}>
              <View style={styles.userMessageBubble}>
                <Text style={[styles.textBase, styles.textSemiBold, styles.textOnPrimary]}>
                  {message.text}
                </Text>
              </View>
              {message.meta ? (
                <Text style={[styles.textXs, styles.textSoft, styles.alignRight]}>
                  {message.meta}
                </Text>
              ) : null}
            </View>
          );
        }

        return (
          <View key={message.id} style={styles.assistantRow}>
            <Image source={{ uri: message.avatar ?? AVATAR_ONE }} style={styles.avatar} />
            <View style={styles.assistantContent}>
              <Text style={[styles.textXs, styles.textSoft]}>{message.name}</Text>
              <View style={styles.assistantBubble}>
                <Text style={[styles.textBase, styles.textDefault]}>{message.text}</Text>
              </View>
              {message.checklist ? <Checklist /> : null}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

function ChatInput({ hidden, bottomOffset }: { hidden: boolean; bottomOffset: number }) {
  if (hidden) {
    return null;
  }

  return (
    <View style={[styles.chatInputWrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <GlassPanel style={styles.chatInput}>
        <Pressable style={styles.circleButton}>
          <MaterialIcon name="add" size={22} color={COLORS.textMuted} />
        </Pressable>
        <TextInput
          placeholder="Ask anything..."
          placeholderTextColor="#9ca3af"
          style={styles.chatTextInput}
        />
        <Pressable style={[styles.circleButton, styles.primaryButton]}>
          <MaterialIcon name="mic" size={20} color="#fff" />
        </Pressable>
      </GlassPanel>
    </View>
  );
}

function DayToggle({
  value,
  onChange,
}: {
  value: "today" | "tomorrow";
  onChange: (value: "today" | "tomorrow") => void;
}) {
  return (
    <View style={styles.dayToggle}>
      <Pressable
        onPress={() => onChange("today")}
        style={[styles.dayToggleButton, value === "today" && styles.dayToggleActive]}
      >
        <Text
          style={[
            styles.textXs,
            styles.textSemiBold,
            value === "today" ? styles.dayToggleTextActive : styles.dayToggleText,
          ]}
        >
          Today
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onChange("tomorrow")}
        style={[styles.dayToggleButton, value === "tomorrow" && styles.dayToggleActive]}
      >
        <Text
          style={[
            styles.textXs,
            styles.textSemiBold,
            value === "tomorrow" ? styles.dayToggleTextActive : styles.dayToggleText,
          ]}
        >
          Tomorrow
        </Text>
      </Pressable>
    </View>
  );
}

function Drawer({
  progress,
  isExpanded,
  onExpand,
  onCollapse,
  jobs,
  jobSummary,
  dayFilter,
  onDayChange,
  panHandlers,
}: {
  progress: Animated.AnimatedInterpolation<number>;
  isExpanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
  jobs: JobCardData[];
  jobSummary: JobSummary;
  dayFilter: "today" | "tomorrow";
  onDayChange: (value: "today" | "tomorrow") => void;
  panHandlers: GestureResponderHandlers;
}) {
  const collapsedOpacity = Animated.subtract(1, progress);
  const collapsedTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
    extrapolate: "clamp",
  });
  const expandedOpacity = progress;
  const expandedTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
    extrapolate: "clamp",
  });

  const remaining = Math.max(jobSummary.total - 2, 0);
  const dayLabel = dayFilter === "today" ? "Today" : "Tomorrow";

  const handlePress = isExpanded ? onCollapse : onExpand;

  return (
    <View style={styles.drawerExpanded}>
      <View style={styles.drawerHeaderContainer} {...panHandlers}>
        <Pressable style={styles.drawerHandleArea} onPress={handlePress} {...panHandlers}>
          <View style={styles.drawerHandle} />
        </Pressable>
        <View style={styles.drawerHeaderStack} {...panHandlers}>
          <Animated.View
            pointerEvents={isExpanded ? "none" : "auto"}
            style={[
              styles.drawerHeaderCollapsed,
              {
                opacity: collapsedOpacity,
                transform: [{ translateY: collapsedTranslate }],
              },
            ]}
          >
            <View style={styles.drawerHeaderLeft}>
              <Text style={[styles.textLg, styles.textBold]}>{dayLabel}</Text>
              {jobSummary.total > 0 ? (
                <View style={styles.drawerHeaderMeta}>
                  <View style={styles.dot} />
                  <Text style={[styles.textSm, styles.textMuted]}>{jobSummary.total} jobs</Text>
                </View>
              ) : null}
            </View>
            <DayToggle value={dayFilter} onChange={onDayChange} />
          </Animated.View>
          <Animated.View
            pointerEvents={isExpanded ? "auto" : "none"}
            style={[
              styles.drawerHeaderExpanded,
              {
                opacity: expandedOpacity,
                transform: [{ translateY: expandedTranslate }],
              },
            ]}
          >
            <View style={styles.drawerHeaderLeft}>
              <Text style={[styles.textLg, styles.textBold]}>{dayLabel}</Text>
              {jobSummary.total > 0 ? (
                <Text style={[styles.textSm, styles.textMuted]}>
                  {jobSummary.total} jobs scheduled • {remaining} remaining
                </Text>
              ) : null}
            </View>
            <DayToggle value={dayFilter} onChange={onDayChange} />
          </Animated.View>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.timelineScroll}
        showsVerticalScrollIndicator={false}
      >
        {jobs.map((job, index) => (
          <TimelineItem key={job.id} job={job} index={index} />
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

function TimelineItem({ job, index }: { job: JobCardData; index: number }) {
  const isPrimary = index === 0;
  const statusStyle =
    job.status === "in_progress" ? styles.statusInProgress : styles.statusScheduled;
  const statusLabel =
    job.status === "in_progress"
      ? "In Progress"
      : job.status === "pending"
        ? "Pending"
        : "Scheduled";

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <Text
          style={[
            styles.textXs,
            styles.textSemiBold,
            isPrimary ? styles.textDefault : styles.textSoft,
          ]}
        >
          {job.time}
        </Text>
        <View
          style={[
            styles.timelineDot,
            isPrimary ? styles.timelineDotActive : styles.timelineDotInactive,
          ]}
        />
        {index < 2 ? <View style={styles.timelineLine} /> : null}
      </View>
      <View style={styles.timelineCard}>
        <View style={styles.timelineHeader}>
          <Text style={[styles.textLg, styles.textBold]}>{job.title}</Text>
          <View style={[styles.statusPill, statusStyle]}>
            <Text
              style={[
                styles.textXs,
                styles.textSemiBold,
                job.status === "in_progress" ? styles.primaryText : styles.textMuted,
              ]}
            >
              {statusLabel}
            </Text>
          </View>
        </View>
        <View style={styles.timelineMeta}>
          <MaterialIcon name="location_on" size={16} color={COLORS.textSoft} />
          <Text style={[styles.textSm, styles.textMuted]}>{job.location}</Text>
        </View>
        {job.description ? (
          <View style={styles.timelineDescription}>
            <Text style={[styles.textSm, styles.textDefault]}>{job.description}</Text>
          </View>
        ) : null}
        <View style={styles.actionRowCompact}>
          <Pressable style={styles.compactButton}>
            <MaterialIcon name="play_arrow" size={20} color={COLORS.textMuted} />
          </Pressable>
          <Pressable style={styles.compactButton}>
            <MaterialIcon name="call" size={20} color={COLORS.textMuted} />
          </Pressable>
          <Pressable style={[styles.compactButton, styles.compactPrimary]}>
            <MaterialIcon name="near_me" size={20} color={COLORS.primary} />
          </Pressable>
          <Pressable style={[styles.compactButton, styles.compactSuccess]}>
            <MaterialIcon name="check" size={20} color={COLORS.success} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [isExpanded, setIsExpanded] = useState(false);
  const [dayFilter, setDayFilter] = useState<"today" | "tomorrow">("today");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const translateY = useRef(new Animated.Value(0)).current;
  const offsetRef = useRef(0);

  const collapsedHeight = Math.max(200, Math.round(height * 0.22));
  const expandedHeight = Math.max(520, Math.round(height * 0.85));
  const maxOffset = Math.max(0, expandedHeight - collapsedHeight);

  const dayOffset = dayFilter === "today" ? 0 : 1;
  const { jobCards, jobSummary } = useJobs(dayOffset);

  useEffect(() => {
    offsetRef.current = maxOffset;
    translateY.setValue(maxOffset);
    setIsExpanded(false);
  }, [maxOffset, translateY]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardVisible(true);
      setKeyboardHeight(event.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const snapTo = useCallback(
    (expanded: boolean) => {
      const toValue = expanded ? 0 : maxOffset;
      offsetRef.current = toValue;
      setIsExpanded(expanded);
      Animated.spring(translateY, {
        toValue,
        useNativeDriver: true,
        tension: 120,
        friction: 18,
      }).start();
    },
    [maxOffset, translateY],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) => {
          const isVertical =
            Math.abs(gesture.dy) > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx);
          return isVertical;
        },
        onMoveShouldSetPanResponderCapture: (_, gesture) => {
          const isVertical =
            Math.abs(gesture.dy) > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx);
          return isVertical;
        },
        onPanResponderMove: (_, gesture) => {
          const next = Math.max(0, Math.min(maxOffset, offsetRef.current + gesture.dy));
          translateY.setValue(next);
        },
        onPanResponderRelease: (_, gesture) => {
          const next = Math.max(0, Math.min(maxOffset, offsetRef.current + gesture.dy));
          const shouldExpand = gesture.vy < -0.35 || next < maxOffset * 0.5;
          snapTo(shouldExpand);
        },
      }),
    [maxOffset, snapTo, translateY],
  );

  const keyboardLift = Math.max(0, keyboardHeight - insets.bottom);
  const inputBottom = Math.max(
    collapsedHeight - 8 + insets.bottom,
    keyboardVisible ? keyboardHeight + 12 : 0,
  );

  return (
    <View style={styles.screen}>
      <FloatingNav />

      <ChatArea dimmed={isExpanded} />

      <ChatInput hidden={isExpanded && !keyboardVisible} bottomOffset={inputBottom} />

      <Animated.View
        style={[
          styles.sheetBase,
          {
            height: expandedHeight,
            paddingBottom: insets.bottom,
            bottom: keyboardLift,
            transform: [{ translateY }],
          },
        ]}
      >
        <Drawer
          progress={translateY.interpolate({
            inputRange: [0, maxOffset],
            outputRange: [1, 0],
            extrapolate: "clamp",
          })}
          isExpanded={isExpanded}
          onExpand={() => snapTo(true)}
          onCollapse={() => snapTo(false)}
          jobs={jobCards}
          jobSummary={jobSummary}
          dayFilter={dayFilter}
          onDayChange={setDayFilter}
          panHandlers={panResponder.panHandlers}
        />
      </Animated.View>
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
  textLg: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    color: COLORS.text,
  },
  textXl: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  textBold: {
    fontFamily: FONTS.bold,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textDefault: {
    color: COLORS.text,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
  textSoft: {
    color: COLORS.textSoft,
  },
  textOnPrimary: {
    color: "#fff",
  },
  primaryText: {
    color: COLORS.primary,
  },
  uppercase: {
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  alignRight: {
    textAlign: "right",
  },
  glassPanel: {
    backgroundColor: "rgba(255,255,255,0.78)",
    borderRadius: 999,
    overflow: "hidden",
  },
  chatScroll: {
    flex: 1,
  },
  chatDimmed: {
    opacity: 0.5,
  },
  chatContent: {
    paddingHorizontal: 20,
    gap: 18,
    alignSelf: "center",
    width: "100%",
    maxWidth: 440,
  },
  dateDivider: {
    alignItems: "center",
  },
  assistantRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-end",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  assistantContent: {
    flex: 1,
    maxWidth: "85%",
    gap: 8,
  },
  assistantBubble: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: "100%",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  userMessageRow: {
    alignItems: "flex-end",
    gap: 6,
  },
  userMessageBubble: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: "85%",
    shadowColor: "#1d4ed8",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  checklistCard: {
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    overflow: "hidden",
  },
  checklistHeader: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#f8fafc",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  checklistBody: {
    paddingHorizontal: 16,
  },
  checkRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingVertical: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#eef2ff",
    borderColor: "#bfdbfe",
  },
  checkDivider: {
    height: 1,
    backgroundColor: "#f3f4f6",
  },
  checklistFooter: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#f8fafc",
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    alignItems: "center",
  },
  chatInputWrapper: {
    position: "absolute",
    left: 20,
    right: 20,
    zIndex: 60,
  },
  chatInput: {
    borderRadius: 999,
    padding: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  chatTextInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 16,
    color: COLORS.text,
  },
  sheetBase: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -8 },
    elevation: 12,
    zIndex: 80,
  },
  drawerCollapsed: {
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  drawerHandleArea: {
    alignItems: "center",
    paddingVertical: 12,
    minHeight: 44,
  },
  drawerHandle: {
    width: 46,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#d1d5db",
    opacity: 0.7,
  },
  drawerHeaderStack: {
    position: "relative",
    minHeight: 56,
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  drawerHeaderCollapsed: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 4,
  },
  drawerHeaderExpanded: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 6,
  },
  drawerHeaderLeft: {
    gap: 4,
  },
  dayToggle: {
    flexDirection: "row",
    gap: 4,
    backgroundColor: "#eef2f7",
    padding: 4,
    borderRadius: 999,
  },
  dayToggleButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dayToggleActive: {
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  dayToggleText: {
    color: COLORS.textSoft,
  },
  dayToggleTextActive: {
    color: COLORS.text,
  },
  drawerHeaderMeta: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    marginTop: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textSoft,
  },
  expandButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  peekWrapper: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  peekTimeline: {
    alignItems: "center",
    paddingTop: 6,
  },
  peekDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginBottom: 8,
  },
  peekLine: {
    width: 2,
    height: 46,
    backgroundColor: "#e5e7eb",
  },
  peekCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  peekCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  timePill: {
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  peekActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  peekButton: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 8,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  peekButtonPrimary: {
    backgroundColor: COLORS.primary,
  },
  drawerExpanded: {
    flex: 1,
  },
  drawerHeaderContainer: {
    backgroundColor: "#ffffff",
    paddingBottom: 8,
  },
  timelineScroll: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 20,
  },
  timelineRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineLeft: {
    alignItems: "center",
    width: 44,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 6,
    marginBottom: 6,
  },
  timelineDotActive: {
    backgroundColor: COLORS.primary,
  },
  timelineDotInactive: {
    backgroundColor: "#d1d5db",
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#e5e7eb",
  },
  timelineCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    gap: 12,
  },
  timelineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#f1f5f9",
  },
  statusInProgress: {
    backgroundColor: COLORS.blueSoft,
  },
  statusScheduled: {
    backgroundColor: "#f1f5f9",
  },
  timelineMeta: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  timelineDescription: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  timelineActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  actionButton: {
    flexBasis: "48%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#f3f4f6",
  },
  actionPrimary: {
    backgroundColor: COLORS.primary,
  },
  actionSuccess: {
    backgroundColor: COLORS.success,
  },
  actionRowCompact: {
    flexDirection: "row",
    gap: 10,
  },
  compactButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  compactPrimary: {
    backgroundColor: "#e8f1fd",
  },
  compactSuccess: {
    backgroundColor: "#e8f7ef",
  },
});
