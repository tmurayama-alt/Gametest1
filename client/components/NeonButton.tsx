import React from "react";
import { StyleSheet, Pressable, ViewStyle, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { GameColors, BorderRadius, Spacing, Typography } from "@/constants/theme";
import { GlowText } from "./GlowText";

interface NeonButtonProps {
  title: string;
  onPress?: () => void;
  color?: string;
  style?: ViewStyle;
  icon?: keyof typeof Feather.glyphMap;
  size?: "large" | "medium" | "small";
  variant?: "filled" | "outline";
  disabled?: boolean;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.4,
  stiffness: 180,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function NeonButton({
  title,
  onPress,
  color = GameColors.primary,
  style,
  icon,
  size = "medium",
  variant = "filled",
  disabled = false,
}: NeonButtonProps) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.6);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glowOpacity.value,
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.95, springConfig);
      glowOpacity.value = withSpring(1, springConfig);
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSpring(1, springConfig);
      glowOpacity.value = withSpring(0.6, springConfig);
    }
  };

  const handlePress = () => {
    if (!disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPress?.();
    }
  };

  const sizeStyles = {
    large: {
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing["3xl"],
      fontSize: Typography.h3.fontSize,
    },
    medium: {
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing["2xl"],
      fontSize: Typography.body.fontSize,
    },
    small: {
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      fontSize: Typography.small.fontSize,
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.button,
        {
          paddingVertical: currentSize.paddingVertical,
          paddingHorizontal: currentSize.paddingHorizontal,
          backgroundColor: variant === "filled" ? color + "20" : "transparent",
          borderColor: color,
          shadowColor: color,
          opacity: disabled ? 0.5 : 1,
        },
        animatedStyle,
        glowStyle,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon ? (
          <Feather
            name={icon}
            size={currentSize.fontSize + 4}
            color={color}
            style={styles.icon}
          />
        ) : null}
        <GlowText
          size={size === "large" ? "headline" : size === "small" ? "caption" : "body"}
          color={color}
          glowColor={color}
        >
          {title}
        </GlowText>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 15,
    elevation: 10,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    marginRight: Spacing.sm,
  },
});
