import { Slot } from "expo-router";
import { View } from "react-native";

import { EdgeSwipeNavigator } from "@/components/edge-swipe-navigator";
import { FloatingNav } from "@/components/floating-nav";

export default function TabLayout() {
  return (
    <EdgeSwipeNavigator enabled>
      <View style={{ flex: 1 }}>
        <Slot />
        <FloatingNav />
      </View>
    </EdgeSwipeNavigator>
  );
}
