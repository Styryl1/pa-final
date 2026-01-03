import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";

const THREADS = {
  "thread-1": {
    name: "J. de Vries",
    status: "Urgent leak",
    messages: [
      {
        id: "m1",
        from: "customer",
        text: "Hi, we’re home after 14:00. Is that still okay?",
        time: "09:08",
      },
      {
        id: "m2",
        from: "me",
        text: "Yes, we’ll arrive around 14:15. I’ll keep you posted.",
        time: "09:10",
      },
      {
        id: "m3",
        from: "customer",
        text: "Thanks! Please call when you’re nearby.",
        time: "09:12",
      },
    ],
  },
  "thread-2": {
    name: "Van Dijk BV",
    status: "Invoice question",
    messages: [
      {
        id: "m1",
        from: "customer",
        text: "We received the invoice. Can we pay next week?",
        time: "Yesterday",
      },
      {
        id: "m2",
        from: "me",
        text: "No problem. I’ll update the due date to next week.",
        time: "Yesterday",
      },
    ],
  },
  "thread-3": {
    name: "Mrs. Robinson",
    status: "Follow-up",
    messages: [
      {
        id: "m1",
        from: "customer",
        text: "The heater is making noise again.",
        time: "Mon",
      },
      {
        id: "m2",
        from: "me",
        text: "I can schedule a quick check tomorrow morning.",
        time: "Mon",
      },
    ],
  },
  "thread-4": {
    name: "Hoofdstraat 12",
    status: "Reschedule",
    messages: [
      {
        id: "m1",
        from: "customer",
        text: "No one answered, can we reschedule?",
        time: "Sun",
      },
    ],
  },
} as const;

export default function MessageThreadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const [draft, setDraft] = useState("");

  const thread = useMemo(() => {
    const id = params.id ?? "thread-1";
    return THREADS[id as keyof typeof THREADS] ?? THREADS["thread-1"];
  }, [params.id]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{thread.name}</Text>
          <Text style={styles.headerSubtitle}>{thread.status}</Text>
        </View>
        <Pressable style={styles.headerButton}>
          <MaterialIcon name="more_horiz" size={22} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.messages, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {thread.messages.map((message) => {
          const isMe = message.from === "me";
          return (
            <View
              key={message.id}
              style={[styles.messageRow, isMe ? styles.messageRowRight : styles.messageRowLeft]}
            >
              <View style={[styles.messageBubble, isMe ? styles.messageBubbleMe : null]}>
                <Text style={[styles.messageText, isMe ? styles.messageTextMe : null]}>
                  {message.text}
                </Text>
              </View>
              <Text style={styles.messageMeta}>{message.time}</Text>
            </View>
          );
        })}
      </ScrollView>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
        style={[styles.composer, { paddingBottom: 16 + insets.bottom }]}
      >
        <View style={styles.composerInner}>
          <Pressable style={styles.composerIcon}>
            <MaterialIcon name="add" size={22} color={COLORS.textMuted} />
          </Pressable>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Type a message"
            placeholderTextColor={COLORS.textMuted}
            style={styles.composerInput}
          />
          <Pressable style={[styles.composerIcon, styles.composerPrimary]}>
            <MaterialIcon name="mic" size={20} color="#ffffff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.background,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.text,
  },
  headerSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  messages: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 14,
  },
  messageRow: {
    maxWidth: "78%",
    gap: 4,
  },
  messageRowRight: {
    alignSelf: "flex-end",
    alignItems: "flex-end",
  },
  messageRowLeft: {
    alignSelf: "flex-start",
    alignItems: "flex-start",
  },
  messageBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  messageBubbleMe: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  messageText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.text,
  },
  messageTextMe: {
    color: "#ffffff",
  },
  messageMeta: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  composer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  composerInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },
  composerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  composerPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  composerInput: {
    flex: 1,
    minHeight: 42,
    borderRadius: 20,
    paddingHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.text,
  },
});
