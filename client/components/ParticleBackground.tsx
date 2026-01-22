import React, { useEffect, useMemo } from "react";
import { StyleSheet, Dimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { GameColors } from "@/constants/theme";

interface ParticleProps {
  index: number;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay: number;
}

function Particle({ size, initialX, initialY, duration, delay }: ParticleProps) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(-200, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );

    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0, {
          duration,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      )
    );
  }, [delay, duration, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: size,
          height: size,
          left: initialX,
          top: initialY,
          backgroundColor: GameColors.primary,
        },
        animatedStyle,
      ]}
    />
  );
}

interface ParticleBackgroundProps {
  particleCount?: number;
}

export function ParticleBackground({ particleCount = 20 }: ParticleBackgroundProps) {
  const { width, height } = Dimensions.get("window");

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, index) => ({
      index,
      size: Math.random() * 4 + 2,
      initialX: Math.random() * width,
      initialY: Math.random() * height + height,
      duration: Math.random() * 5000 + 8000,
      delay: Math.random() * 3000,
    }));
  }, [particleCount, width, height]);

  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map((particle) => (
        <Particle key={particle.index} {...particle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  particle: {
    position: "absolute",
    borderRadius: 50,
    shadowColor: GameColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
    elevation: 5,
  },
});
