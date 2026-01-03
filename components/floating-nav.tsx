import MaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import { usePathname, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { MaterialIcon } from "@/components/ui/material-icon";
import { NAV_ITEMS, resolveNavKey } from "@/constants/navigation";
import { COLORS } from "@/constants/ui-tokens";

const PILL_HEIGHT = 48;
const CENTER_BUTTON_SIZE = 58;
const CENTER_BUTTON_OFFSET = 6;
const CUTOUT_PADDING = 3;
const CUTOUT_RADIUS = CENTER_BUTTON_SIZE / 2 + CUTOUT_PADDING;
const CUTOUT_GAP = 1;
const INNER_ICON_GAP = 20;

type PillSide = "left" | "right";

function buildPillPath({ width, height, side }: { width: number; height: number; side: PillSide }) {
  const radius = height / 2;
  const hasLeftRadius = side === "left";
  const hasRightRadius = side === "right";
  const leftRadius = hasLeftRadius ? radius : 0;
  const rightRadius = hasRightRadius ? radius : 0;

  const rectPath = [
    `M ${leftRadius} 0`,
    `H ${width - rightRadius}`,
    rightRadius > 0
      ? `A ${rightRadius} ${rightRadius} 0 0 1 ${width} ${rightRadius}`
      : `L ${width} 0`,
    `V ${height - rightRadius}`,
    rightRadius > 0
      ? `A ${rightRadius} ${rightRadius} 0 0 1 ${width - rightRadius} ${height}`
      : `L ${width} ${height}`,
    `H ${leftRadius}`,
    leftRadius > 0
      ? `A ${leftRadius} ${leftRadius} 0 0 1 0 ${height - leftRadius}`
      : `L 0 ${height}`,
    `V ${leftRadius}`,
    leftRadius > 0 ? `A ${leftRadius} ${leftRadius} 0 0 1 ${leftRadius} 0` : `L 0 0`,
    "Z",
  ].join(" ");

  const cutoutCenterX = side === "left" ? width + CUTOUT_GAP / 2 : -CUTOUT_GAP / 2;
  const cutoutCenterY = height / 2 + CENTER_BUTTON_OFFSET;
  const cutoutPath = [
    `M ${cutoutCenterX} ${cutoutCenterY}`,
    `m -${CUTOUT_RADIUS} 0`,
    `a ${CUTOUT_RADIUS} ${CUTOUT_RADIUS} 0 1 0 ${CUTOUT_RADIUS * 2} 0`,
    `a ${CUTOUT_RADIUS} ${CUTOUT_RADIUS} 0 1 0 -${CUTOUT_RADIUS * 2} 0`,
  ].join(" ");

  return `${rectPath} ${cutoutPath}`;
}

function ConcavePill({
  side,
  children,
  onLayout,
}: {
  side: PillSide;
  children: React.ReactNode;
  onLayout?: (event: any) => void;
}) {
  const [layout, setLayout] = useState({ width: 0, height: PILL_HEIGHT });

  const path = useMemo(() => {
    if (!layout.width || !layout.height) {
      return "";
    }
    return buildPillPath({
      width: layout.width,
      height: layout.height,
      side,
    });
  }, [layout, side]);

  return (
    <View
      style={[styles.pillWrapper, { height: PILL_HEIGHT }]}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width !== layout.width || height !== layout.height) {
          setLayout({ width, height });
        }
        onLayout?.(event);
      }}
    >
      {path ? (
        <>
          <MaskedView
            style={StyleSheet.absoluteFill}
            maskElement={
              <Svg width={layout.width} height={layout.height}>
                <Path d={path} fill="#fff" fillRule="evenodd" />
              </Svg>
            }
            pointerEvents="none"
          >
            <View style={StyleSheet.absoluteFill}>
              <BlurView intensity={28} tint="light" style={StyleSheet.absoluteFill} />
              <View style={[StyleSheet.absoluteFill, styles.pillFill]} />
            </View>
          </MaskedView>
          <Svg
            width={layout.width}
            height={layout.height}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          >
            <Path d={path} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={1} />
          </Svg>
        </>
      ) : null}
      <View
        style={[
          styles.pillContent,
          side === "left" ? styles.pillContentLeft : styles.pillContentRight,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export function FloatingNav() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const [leftWidth, setLeftWidth] = useState(0);
  const activeKey = resolveNavKey(pathname) ?? "home";

  const leftItems = NAV_ITEMS.filter((item) => ["jobs", "messages", "calendar"].includes(item.key));
  const rightItems = NAV_ITEMS.filter((item) =>
    ["invoices", "customers", "settings"].includes(item.key),
  );
  const homeItem = NAV_ITEMS.find((item) => item.key === "home");
  const bubbleLeft =
    leftWidth > 0 ? leftWidth + CUTOUT_GAP / 2 - CENTER_BUTTON_SIZE / 2 : undefined;

  return (
    <View style={[styles.wrapper, { top: insets.top + 10 }]}>
      <View style={styles.navShell}>
        <ConcavePill
          side="left"
          onLayout={(event) => {
            setLeftWidth(event.nativeEvent.layout.width);
          }}
        >
          {leftItems.map((item) => {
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
                  {item.key === "messages" ? <View style={styles.navDot} /> : null}
                </View>
              </Pressable>
            );
          })}
        </ConcavePill>
        <View style={styles.navCutoutGap} />
        <ConcavePill side="right">
          {rightItems.map((item) => {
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
                <MaterialIcon name={item.icon} size={24} color={color} />
              </Pressable>
            );
          })}
        </ConcavePill>
        {homeItem ? (
          <Pressable
            style={[styles.centerButton, bubbleLeft !== undefined && { left: bubbleLeft }]}
            onPress={() => {
              if (homeItem.route && homeItem.route !== pathname) {
                router.push(homeItem.route as never);
              }
            }}
          >
            <MaterialIcon name={homeItem.icon} size={26} color={COLORS.primary} />
          </Pressable>
        ) : null}
      </View>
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
  navShell: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    position: "relative",
  },
  navCutoutGap: {
    width: CUTOUT_GAP,
  },
  navIcon: {
    alignItems: "center",
    justifyContent: "center",
  },
  pillWrapper: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: PILL_HEIGHT,
  },
  pillFill: {
    backgroundColor: "rgba(255,255,255,0.78)",
  },
  pillContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingLeft: 22,
    paddingRight: 22,
    height: PILL_HEIGHT,
  },
  pillContentLeft: {
    paddingRight: 22 + INNER_ICON_GAP,
  },
  pillContentRight: {
    paddingLeft: 22 + INNER_ICON_GAP,
  },
  centerButton: {
    position: "absolute",
    width: CENTER_BUTTON_SIZE,
    height: CENTER_BUTTON_SIZE,
    borderRadius: CENTER_BUTTON_SIZE / 2,
    top: (PILL_HEIGHT - CENTER_BUTTON_SIZE) / 2 + CENTER_BUTTON_OFFSET,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.95)",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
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
