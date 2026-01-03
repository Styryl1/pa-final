import { Image } from "expo-image";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { useJobDetails } from "@/hooks/use-job-details";

const MATERIALS = [
  { id: "m1", name: "Thermocouple", qty: 2 },
  { id: "m2", name: "Sealant kit", qty: 1 },
  { id: "m3", name: "Copper elbow 15mm", qty: 3 },
];

const PHOTOS = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAv37IrzVtDiMaIQ22p79YLkg87waOe6sW-rwH3U6xP0Ycq0MlcvhR7Ej95j36u2XROIF5uvSql4mBmOgxlXrvmbwzdCXQX5v-l06fC96XL0mR_fJ-KLGXROweONx4d1MOdbWiMZe1jEqQyGwdoa6XBU7AhDg_LBTBVXpW_UB3OX-nO2y3uyyRoNgOOdXa8McD7v3QmQvpkQWEEl583-q_kw5UPGPmdzXE85TVlf_iq10QZzqU6u-WbkAAjlIOpUz5mgjMu8sR7TfVE",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBtIBu21eEM88zTo3F-P3j-0BVOSEXinqVU7k7E_utAvjtlah-Ec7nvW72T73PWkXRV4KFR0mHi3ErGI9hC0yd9wuWkxCY9rSAKj1NS4ix1o7_XXkUnHs9aG1Q3YoZtwWXk4nBZWhh80tRZgQEP_p5X0FD4MrpXBBDmNrqKAEyxlS2e9YbFux7ENhDB2fS033GWro1Lm5kFkkEQL9gI6H_rFanFUnQq8aRDz-yhNVUTfd5dYhXSCMBv21Vqf7Oxtmh-trdQaDoFQGhS",
];

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(minutes / 60);
  const displayMinutes = minutes % 60;
  const displaySeconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(displayMinutes).padStart(2, "0")}`;
  }
  return `${String(displayMinutes).padStart(2, "0")}:${String(displaySeconds).padStart(2, "0")}`;
}

export default function ActiveJobScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const { job } = useJobDetails(params.id);

  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(18 * 60 + 24);
  const [note, setNote] = useState("");
  const [onMyWay, setOnMyWay] = useState(false);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const statusPill = useMemo(() => {
    if (onMyWay) {
      return { label: "On my way", color: COLORS.primary };
    }
    return { label: "On site", color: COLORS.success };
  }, [onMyWay]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Active job card</Text>
        <Pressable style={styles.headerButton}>
          <MaterialIcon name="more_horiz" size={22} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 160 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroGlow} />
          <View style={styles.heroTop}>
            <View style={styles.heroChips}>
              <View style={[styles.statusPill, { borderColor: statusPill.color }]}>
                <View style={[styles.statusDot, { backgroundColor: statusPill.color }]} />
                <Text style={[styles.statusText, { color: statusPill.color }]}>
                  {statusPill.label}
                </Text>
              </View>
              <View style={styles.timerPill}>
                <MaterialIcon name="timer" size={14} color={COLORS.textMuted} />
                <Text style={styles.timerText}>{formatDuration(elapsedSeconds)}</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>{job.title}</Text>
            <Text style={styles.heroSubtitle}>{job.address}</Text>
          </View>

          <View style={styles.quickActions}>
            <Pressable
              style={[styles.quickButton, onMyWay && styles.quickButtonPrimary]}
              onPress={() => setOnMyWay((prev) => !prev)}
            >
              <MaterialIcon name="near_me" size={18} color={onMyWay ? "#ffffff" : COLORS.text} />
              <Text style={[styles.quickText, onMyWay && styles.textOnPrimary]}>On my way</Text>
            </Pressable>
            <Pressable style={styles.quickButton}>
              <MaterialIcon name="navigation" size={18} color={COLORS.text} />
              <Text style={styles.quickText}>Navigate</Text>
            </Pressable>
            <Pressable style={styles.quickButton}>
              <MaterialIcon name="call" size={18} color={COLORS.text} />
              <Text style={styles.quickText}>Call</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Timer</Text>
            <Pressable
              style={[styles.timerToggle, isRunning ? styles.timerStop : styles.timerStart]}
              onPress={() => setIsRunning((prev) => !prev)}
            >
              <MaterialIcon name={isRunning ? "pause" : "play_arrow"} size={16} color="#fff" />
              <Text style={styles.timerToggleText}>{isRunning ? "Pause" : "Start"}</Text>
            </Pressable>
          </View>
          <View style={styles.timerDisplay}>
            <Text style={styles.timerValue}>{formatDuration(elapsedSeconds)}</Text>
            <Text style={styles.timerHint}>Active work time today</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Materials used</Text>
            <Pressable style={styles.linkButton}>
              <Text style={styles.linkText}>+ Add</Text>
            </Pressable>
          </View>
          {MATERIALS.map((item) => (
            <View key={item.id} style={styles.materialRow}>
              <View style={styles.materialIcon}>
                <MaterialIcon name="plumbing" size={16} color={COLORS.textMuted} />
              </View>
              <Text style={styles.materialName}>{item.name}</Text>
              <View style={styles.materialQty}>
                <Text style={styles.materialQtyText}>{item.qty}x</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <Pressable style={styles.linkButton}>
              <Text style={styles.linkText}>+ Add</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.photoRow}>
              <Pressable style={styles.photoAdd}>
                <MaterialIcon name="add_a_photo" size={20} color={COLORS.textMuted} />
                <Text style={styles.photoAddText}>Photo</Text>
              </Pressable>
              {PHOTOS.map((uri) => (
                <View key={uri} style={styles.photoTile}>
                  <Image source={{ uri }} style={styles.photoImage} />
                  <View style={styles.photoOverlay} />
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Pressable style={styles.linkButton}>
              <Text style={styles.linkText}>Dictate</Text>
            </Pressable>
          </View>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add job notes, materials, or follow-up tasks"
            placeholderTextColor={COLORS.textMuted}
            style={styles.notesInput}
            multiline
          />
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.bottomRow}>
          <Pressable style={styles.bottomSecondary}>
            <MaterialIcon name="check_circle" size={18} color={COLORS.text} />
            <Text style={styles.bottomSecondaryText}>Complete</Text>
          </Pressable>
          <Pressable
            style={[styles.bottomPrimary, !isRunning && styles.bottomPrimaryPaused]}
            onPress={() => setIsRunning((prev) => !prev)}
          >
            <MaterialIcon name={isRunning ? "pause" : "play_arrow"} size={18} color="#fff" />
            <Text style={styles.bottomPrimaryText}>{isRunning ? "Pause" : "Start"}</Text>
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
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.divider,
    gap: 16,
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(25,127,230,0.08)",
  },
  heroTop: {
    gap: 8,
  },
  heroChips: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: "rgba(25,127,230,0.08)",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
  timerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.cardSoft,
  },
  timerText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  heroTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  heroSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  quickActions: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  quickButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  quickButtonPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  quickText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
  },
  textOnPrimary: {
    color: "#fff",
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.divider,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.text,
  },
  linkButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.cardSoft,
  },
  linkText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },
  timerDisplay: {
    alignItems: "center",
    paddingVertical: 10,
  },
  timerValue: {
    fontFamily: FONTS.bold,
    fontSize: 32,
    color: COLORS.text,
  },
  timerHint: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 6,
  },
  timerToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  timerStart: {
    backgroundColor: COLORS.success,
  },
  timerStop: {
    backgroundColor: COLORS.danger,
  },
  timerToggleText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: "#fff",
  },
  materialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  materialIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  materialName: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.text,
  },
  materialQty: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: COLORS.cardSoft,
  },
  materialQtyText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  photoRow: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 6,
  },
  photoAdd: {
    width: 86,
    height: 86,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.cardSoft,
  },
  photoAddText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  photoTile: {
    width: 86,
    height: 86,
    borderRadius: 18,
    backgroundColor: COLORS.cardSoft,
    overflow: "hidden",
  },
  photoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  photoImage: {
    width: "100%",
    height: "100%",
  },
  notesInput: {
    minHeight: 120,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.divider,
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text,
    backgroundColor: COLORS.cardSoft,
    textAlignVertical: "top",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  bottomRow: {
    flexDirection: "row",
    gap: 12,
  },
  bottomSecondary: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  bottomSecondaryText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.text,
  },
  bottomPrimary: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  bottomPrimaryPaused: {
    backgroundColor: COLORS.success,
  },
  bottomPrimaryText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: "#fff",
  },
});
