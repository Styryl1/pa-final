import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import type { StyleProp, TextStyle } from "react-native";

export type MaterialIconProps = {
  name: string;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
};

export function MaterialIcon({ name, size = 22, color = "#111418", style }: MaterialIconProps) {
  const iconName = name.replace(/_/g, "-");
  return <MaterialIcons name={iconName as any} size={size} color={color} style={style} />;
}
