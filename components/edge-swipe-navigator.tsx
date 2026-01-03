import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { PanResponder, StyleSheet, View, useWindowDimensions } from "react-native";

import { NAV_ITEMS, isNavRootPath, resolveNavIndex } from "@/constants/navigation";
import { SwipeBlockerContext, type SwipeBlockerRect } from "@/components/swipe-blocker";

const SWIPE_DISTANCE = 70;
const SWIPE_VELOCITY = 0.35;
const EDGE_SWIPE_ZONE = 28;

export function EdgeSwipeNavigator({
  children,
  enabled = true,
}: {
  children: React.ReactNode;
  enabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const blockersRef = React.useRef(new Map<string, SwipeBlockerRect>());
  const startXRef = React.useRef(0);
  const startYRef = React.useRef(0);

  const isRootRoute = isNavRootPath(pathname);
  const isSubRoute = !isRootRoute;
  const edgeOnly = pathname === "/calendar";
  const shouldRespectBlockers = !edgeOnly && !isSubRoute;

  const registerBlocker = useCallback((id: string, rect: SwipeBlockerRect) => {
    blockersRef.current.set(id, rect);
  }, []);

  const unregisterBlocker = useCallback((id: string) => {
    blockersRef.current.delete(id);
  }, []);

  const isBlocked = useCallback((pageX: number, pageY: number) => {
    for (const rect of blockersRef.current.values()) {
      const insideX = pageX >= rect.x && pageX <= rect.x + rect.width;
      const insideY = pageY >= rect.y && pageY <= rect.y + rect.height;
      if (insideX && insideY) {
        return true;
      }
    }
    return false;
  }, []);

  const isEdgeSwipeStart = useCallback(
    (startX: number) => {
      if (isSubRoute) {
        return startX <= EDGE_SWIPE_ZONE;
      }
      if (!edgeOnly) {
        return true;
      }
      return startX <= EDGE_SWIPE_ZONE || startX >= width - EDGE_SWIPE_ZONE;
    },
    [edgeOnly, isSubRoute, width],
  );

  const { currentIndex, prevRoute, nextRoute } = useMemo(() => {
    const index = isRootRoute ? resolveNavIndex(pathname) : -1;
    const prev = index > 0 ? NAV_ITEMS[index - 1]?.route : null;
    const next = index >= 0 && index < NAV_ITEMS.length - 1 ? NAV_ITEMS[index + 1]?.route : null;
    return { currentIndex: index, prevRoute: prev, nextRoute: next };
  }, [isRootRoute, pathname]);

  const panResponder = useMemo(() => {
    if (!enabled) {
      return null;
    }
    return PanResponder.create({
      onStartShouldSetPanResponder: (event) => {
        startXRef.current = event.nativeEvent.pageX ?? 0;
        startYRef.current = event.nativeEvent.pageY ?? 0;
        return false;
      },
      onStartShouldSetPanResponderCapture: (event) => {
        startXRef.current = event.nativeEvent.pageX ?? 0;
        startYRef.current = event.nativeEvent.pageY ?? 0;
        return false;
      },
      onMoveShouldSetPanResponder: (_, gesture) => {
        const startX = startXRef.current || gesture.x0 || 0;
        const startY = startYRef.current || gesture.y0 || 0;
        const edgeSwipe = isEdgeSwipeStart(startX);
        if (!edgeSwipe) {
          return false;
        }
        if (shouldRespectBlockers && isBlocked(startX, startY)) {
          return false;
        }
        const isHorizontal =
          Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy);
        if (isSubRoute && gesture.dx < 0) {
          return false;
        }
        return isHorizontal;
      },
      onMoveShouldSetPanResponderCapture: (_, gesture) => {
        const startX = startXRef.current || gesture.x0 || 0;
        const startY = startYRef.current || gesture.y0 || 0;
        const edgeSwipe = isEdgeSwipeStart(startX);
        if (!edgeSwipe) {
          return false;
        }
        if (shouldRespectBlockers && isBlocked(startX, startY)) {
          return false;
        }
        const isHorizontal =
          Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy);
        if (isSubRoute && gesture.dx < 0) {
          return false;
        }
        return isHorizontal;
      },
      onPanResponderRelease: (_, gesture) => {
        const swipeRight = gesture.dx > SWIPE_DISTANCE || gesture.vx > SWIPE_VELOCITY;
        const swipeLeft = gesture.dx < -SWIPE_DISTANCE || gesture.vx < -SWIPE_VELOCITY;

        if (isSubRoute) {
          if (swipeRight) {
            router.back();
          }
          return;
        }

        if (swipeRight) {
          if (prevRoute) {
            router.push(prevRoute as never);
          }
          return;
        }
        if (swipeLeft) {
          if (nextRoute) {
            router.push(nextRoute as never);
          }
        }
      },
    });
  }, [
    enabled,
    isBlocked,
    isEdgeSwipeStart,
    isSubRoute,
    nextRoute,
    prevRoute,
    router,
    shouldRespectBlockers,
  ]);

  const contextValue = useMemo(
    () => ({ registerBlocker, unregisterBlocker }),
    [registerBlocker, unregisterBlocker],
  );

  const canSwipe = currentIndex !== -1 || isSubRoute;
  if (!canSwipe) {
    return (
      <SwipeBlockerContext.Provider value={contextValue}>
        <View style={styles.root}>{children}</View>
      </SwipeBlockerContext.Provider>
    );
  }

  return (
    <SwipeBlockerContext.Provider value={contextValue}>
      <View style={styles.root} {...(panResponder?.panHandlers ?? {})}>
        {children}
        <View pointerEvents="none" style={styles.edgeGlowContainer}>
          {(currentIndex !== -1 && prevRoute) || isSubRoute ? (
            <LinearGradient
              colors={["rgba(25,127,230,0.18)", "rgba(25,127,230,0)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.edgeGlowLeft}
            />
          ) : null}
          {currentIndex !== -1 && nextRoute ? (
            <LinearGradient
              colors={["rgba(25,127,230,0)", "rgba(25,127,230,0.18)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.edgeGlowRight}
            />
          ) : null}
        </View>
      </View>
    </SwipeBlockerContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  edgeGlowContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 120,
  },
  edgeGlowLeft: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 28,
  },
  edgeGlowRight: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 28,
  },
});
