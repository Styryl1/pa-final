import { BlurView } from "expo-blur";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS } from "@/constants/ui-tokens";
import { MaterialIcon } from "@/components/ui/material-icon";

const NAV_ITEMS = [
  { key: "jobs", icon: "work", route: "/jobs" },
  { key: "chat", icon: "chat_bubble", route: "/" },
  { key: "calendar", icon: "calendar_month", route: "/calendar" },
  { key: "invoices", icon: "receipt_long", route: "/invoices" },
  { key: "customers", icon: "groups", route: "/customers" },
  { key: "settings", icon: "settings", route: "/settings" },
] as const;

type NavKey = (typeof NAV_ITEMS)[number]["key"];

export function FloatingNav() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const activeKey: NavKey =
    pathname.startsWith("/customers")
      ? "customers"
      : pathname === "/calendar"
        ? "calendar"
        : pathname === "/jobs"
          ? "jobs"
          : pathname === "/invoices"
            ? "invoices"
            : pathname === "/settings"
              ? "settings"
              : "chat";

  return (
    <View style={[styles.wrapper, { top: insets.top + 10 }]}>
      <BlurView intensity={28} tint="light" style={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === activeKey;
          const color = isActive ? COLORS.primary : COLORS.textMuted;
          return (
            <Pressable
              key={item.key}
              style={styles.navIcon}
              onPress={() => {
                if (item.route && item.route !== pathname) {
                  router.push(item.route as never);
                }
              }}
            >
              <View>
                <MaterialIcon name={item.icon} size={24} color={color} />
                {item.key === "chat" ? <View style={styles.navDot} /> : null}
              </View>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 40,
    alignItems: "center",
  },
  nav: {
    flexDirection: "row",
    gap: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    backgroundColor: "rgba(255,255,255,0.78)",
    overflow: "hidden",
  },
  navIcon: {
    alignItems: "center",
    justifyContent: "center",
  },
  navDot: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.red,
    top: -4,
    right: -4,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
});
