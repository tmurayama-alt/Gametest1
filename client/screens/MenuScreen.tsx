import React, { useEffect, useState } from "react";
import { View, StyleSheet, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { GameColors, Spacing } from "@/constants/theme";
import { GlowText } from "@/components/GlowText";
import { NeonButton } from "@/components/NeonButton";
import { ParticleBackground } from "@/components/ParticleBackground";
import { getHighScores, HighScore } from "@/lib/storage";

type MenuScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Menu">;

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<MenuScreenNavigationProp>();
  const [highScore, setHighScore] = useState<number>(0);

  useEffect(() => {
    loadHighScore();
  }, []);

  const loadHighScore = async () => {
    const scores = await getHighScores();
    if (scores.length > 0) {
      setHighScore(scores[0].score);
    }
  };

  const handlePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    navigation.navigate("Game");
  };

  const handleLeaderboard = () => {
    navigation.navigate("Leaderboard");
  };

  const handleSettings = () => {
    navigation.navigate("Settings");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.xl }]}>
      <ParticleBackground particleCount={25} />

      <Animated.View entering={FadeInDown.duration(800).delay(200)} style={styles.header}>
        <Image
          source={require("../../assets/images/icon.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.titleContainer}>
          <GlowText size="display" color={GameColors.primary} glowColor={GameColors.primary}>
            TETRIS
          </GlowText>
          <GlowText size="headline" color={GameColors.secondary} glowColor={GameColors.secondary}>
            EVOLUTION
          </GlowText>
        </View>
      </Animated.View>

      <View style={styles.content}>
        <Animated.View entering={FadeInUp.duration(600).delay(400)} style={styles.buttons}>
          <NeonButton
            title="PLAY"
            onPress={handlePlay}
            size="large"
            icon="play"
            color={GameColors.primary}
            style={styles.button}
          />
          <NeonButton
            title="LEADERBOARD"
            onPress={handleLeaderboard}
            size="medium"
            icon="award"
            color={GameColors.secondary}
            style={styles.button}
          />
          <NeonButton
            title="SETTINGS"
            onPress={handleSettings}
            size="medium"
            icon="settings"
            color={GameColors.textSecondary}
            variant="outline"
            style={styles.button}
          />
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeInUp.duration(600).delay(600)}
        style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}
      >
        {highScore > 0 ? (
          <View style={styles.highScoreContainer}>
            <GlowText size="caption" color={GameColors.textSecondary}>
              HIGH SCORE
            </GlowText>
            <GlowText size="headline" color={GameColors.tertiary} glowColor={GameColors.tertiary}>
              {highScore.toLocaleString()}
            </GlowText>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  header: {
    alignItems: "center",
    paddingTop: Spacing["3xl"],
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: Spacing.lg,
  },
  titleContainer: {
    alignItems: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  buttons: {
    gap: Spacing.lg,
  },
  button: {
    width: "100%",
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  highScoreContainer: {
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: 16,
    backgroundColor: GameColors.surface + "60",
  },
});
