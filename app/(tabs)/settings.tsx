import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/lib/supabase";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (!supabase) {
      return;
    }
    setIsSigningOut(true);
    await supabase.auth.signOut();
    setIsSigningOut(false);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>{session?.user?.email ?? "Signed in user"}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.linkIcon}>
              <MaterialIcon name="account_circle" size={20} color={COLORS.textMuted} />
            </View>
            <View style={styles.cardText}>
              <Text style={[styles.textSm, styles.textSemiBold]}>Account</Text>
              <Text style={[styles.textXs, styles.textMuted]}>
                {session?.user?.email ?? "No session"}
              </Text>
            </View>
          </View>
        </View>

        <Pressable style={styles.linkRow} onPress={() => router.push("/team")}>
          <View style={styles.linkIcon}>
            <MaterialIcon name="groups" size={20} color={COLORS.textMuted} />
          </View>
          <View style={styles.linkText}>
            <Text style={[styles.textSm, styles.textSemiBold]}>Team & technicians</Text>
            <Text style={[styles.textXs, styles.textMuted]}>Roles, availability, invites</Text>
          </View>
          <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
        </Pressable>

        <Pressable style={styles.linkRow} onPress={() => router.push("/settings/company")}>
          <View style={styles.linkIcon}>
            <MaterialIcon name="business" size={20} color={COLORS.textMuted} />
          </View>
          <View style={styles.linkText}>
            <Text style={[styles.textSm, styles.textSemiBold]}>Company profile</Text>
            <Text style={[styles.textXs, styles.textMuted]}>KVK, VAT, branding</Text>
          </View>
          <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
        </Pressable>

        <Pressable style={styles.linkRow} onPress={() => router.push("/settings/payments")}>
          <View style={styles.linkIcon}>
            <MaterialIcon name="credit_card" size={20} color={COLORS.textMuted} />
          </View>
          <View style={styles.linkText}>
            <Text style={[styles.textSm, styles.textSemiBold]}>Payments</Text>
            <Text style={[styles.textXs, styles.textMuted]}>Mollie, payout settings</Text>
          </View>
          <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
        </Pressable>

        <Pressable style={styles.linkRow} onPress={() => router.push("/settings/integrations")}>
          <View style={styles.linkIcon}>
            <MaterialIcon name="link" size={20} color={COLORS.textMuted} />
          </View>
          <View style={styles.linkText}>
            <Text style={[styles.textSm, styles.textSemiBold]}>Integrations</Text>
            <Text style={[styles.textXs, styles.textMuted]}>Moneybird, Mollie, webhook health</Text>
          </View>
          <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
        </Pressable>

        <Pressable
          style={[styles.signOutButton, isSigningOut && styles.signOutButtonDisabled]}
          onPress={handleSignOut}
          disabled={isSigningOut}
        >
          <MaterialIcon name="logout" size={18} color="#ffffff" />
          <Text style={styles.signOutText}>{isSigningOut ? "Signing out…" : "Sign out"}</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    color: COLORS.text,
  },
  headerSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  linkText: {
    flex: 1,
    gap: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardText: {
    gap: 2,
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
  },
  signOutButtonDisabled: {
    opacity: 0.6,
  },
  signOutText: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: "#ffffff",
  },
  textSm: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text,
  },
  textXs: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
});
