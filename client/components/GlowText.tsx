import React from "react";
import { Text, TextStyle, StyleSheet, View } from "react-native";
import { GameColors, Typography } from "@/constants/theme";

interface GlowTextProps {
  children: string;
  size?: "display" | "title" | "headline" | "body" | "caption";
  color?: string;
  glowColor?: string;
  style?: TextStyle;
}

export function GlowText({
  children,
  size = "body",
  color = GameColors.textPrimary,
  glowColor,
  style,
}: GlowTextProps) {
  const sizeStyle = {
    display: Typography.display,
    title: Typography.h1,
    headline: Typography.h3,
    body: Typography.body,
    caption: Typography.caption,
  }[size];

  const actualGlowColor = glowColor || color;

  return (
    <View style={styles.container}>
      <Text
        style={[
          sizeStyle,
          {
            color,
            textShadowColor: actualGlowColor,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 10,
          },
          style,
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
});
