import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { GameColors, BorderRadius, Spacing } from "@/constants/theme";

interface GameControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRotate: () => void;
  onSoftDrop: () => void;
  onHardDrop: () => void;
  disabled?: boolean;
}

interface ControlButtonProps {
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
  onLongPress?: () => void;
  size?: number;
  color?: string;
  disabled?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function ControlButton({
  icon,
  onPress,
  onLongPress,
  size = 48,
  color = GameColors.primary,
  disabled = false,
}: ControlButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.3);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: `${color}${Math.round(opacity.value * 255).toString(16).padStart(2, '0')}`,
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
      opacity.value = withSpring(0.5, { damping: 15, stiffness: 200 });
      Haptics.selectionAsync();
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSpring(1, { damping: 15, stiffness: 200 });
      opacity.value = withSpring(0.3, { damping: 15, stiffness: 200 });
    }
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.button,
        {
          width: size,
          height: size,
          borderColor: color,
          shadowColor: color,
          opacity: disabled ? 0.3 : 1,
        },
        animatedStyle,
      ]}
    >
      <Feather name={icon} size={size * 0.5} color={color} />
    </AnimatedPressable>
  );
}

export function GameControls({
  onMoveLeft,
  onMoveRight,
  onRotate,
  onSoftDrop,
  onHardDrop,
  disabled = false,
}: GameControlsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftControls}>
        <ControlButton
          icon="chevron-left"
          onPress={onMoveLeft}
          size={60}
          disabled={disabled}
        />
        <ControlButton
          icon="chevron-right"
          onPress={onMoveRight}
          size={60}
          disabled={disabled}
        />
      </View>

      <View style={styles.centerControls}>
        <ControlButton
          icon="chevron-down"
          onPress={onSoftDrop}
          size={56}
          color={GameColors.tertiary}
          disabled={disabled}
        />
        <ControlButton
          icon="chevrons-down"
          onPress={onHardDrop}
          size={56}
          color={GameColors.secondary}
          disabled={disabled}
        />
      </View>

      <View style={styles.rightControls}>
        <ControlButton
          icon="rotate-cw"
          onPress={onRotate}
          size={70}
          color={GameColors.primary}
          disabled={disabled}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    width: "100%",
  },
  leftControls: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  centerControls: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  rightControls: {
    alignItems: "center",
  },
  button: {
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
});
