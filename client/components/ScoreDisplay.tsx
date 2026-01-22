import React from "react";
import { View, StyleSheet } from "react-native";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { GameColors, Spacing, BorderRadius, GlowShadow } from "@/constants/theme";
import { GlowText } from "./GlowText";

interface ScoreDisplayProps {
  score: number;
  level: number;
  lines: number;
  compact?: boolean;
}

export function ScoreDisplay({ score, level, lines, compact = false }: ScoreDisplayProps) {
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Animated.View entering={FadeIn.duration(300)} style={styles.compactItem}>
          <GlowText size="caption" color={GameColors.textSecondary}>
            SCORE
          </GlowText>
          <GlowText size="headline" color={GameColors.primary}>
            {score.toLocaleString()}
          </GlowText>
        </Animated.View>
        <Animated.View entering={FadeIn.duration(300).delay(100)} style={styles.compactItem}>
          <GlowText size="caption" color={GameColors.textSecondary}>
            LVL
          </GlowText>
          <GlowText size="headline" color={GameColors.tertiary}>
            {level + 1}
          </GlowText>
        </Animated.View>
        <Animated.View entering={FadeIn.duration(300).delay(200)} style={styles.compactItem}>
          <GlowText size="caption" color={GameColors.textSecondary}>
            LINES
          </GlowText>
          <GlowText size="headline" color={GameColors.secondary}>
            {lines}
          </GlowText>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInUp.duration(400)} style={styles.scoreBox}>
        <GlowText size="caption" color={GameColors.textSecondary}>
          SCORE
        </GlowText>
        <GlowText size="title" color={GameColors.primary}>
          {score.toLocaleString()}
        </GlowText>
      </Animated.View>
      <View style={styles.row}>
        <Animated.View entering={FadeInUp.duration(400).delay(100)} style={styles.statBox}>
          <GlowText size="caption" color={GameColors.textSecondary}>
            LEVEL
          </GlowText>
          <GlowText size="headline" color={GameColors.tertiary}>
            {level + 1}
          </GlowText>
        </Animated.View>
        <Animated.View entering={FadeInUp.duration(400).delay(200)} style={styles.statBox}>
          <GlowText size="caption" color={GameColors.textSecondary}>
            LINES
          </GlowText>
          <GlowText size="headline" color={GameColors.secondary}>
            {lines}
          </GlowText>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: Spacing.lg,
  },
  compactContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: Spacing.lg,
  },
  compactItem: {
    alignItems: "center",
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    backgroundColor: GameColors.surface + "60",
    minWidth: 80,
  },
  scoreBox: {
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: GameColors.surface + "80",
    borderWidth: 1,
    borderColor: GameColors.primary + "40",
    minWidth: 200,
    ...GlowShadow.subtle,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  statBox: {
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: GameColors.surface + "60",
    borderWidth: 1,
    borderColor: GameColors.border,
    minWidth: 90,
  },
});
