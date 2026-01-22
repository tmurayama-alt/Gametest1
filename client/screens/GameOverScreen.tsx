import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown, FadeInUp, ZoomIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { GameColors, Spacing, BorderRadius, GlowShadow } from "@/constants/theme";
import { GlowText } from "@/components/GlowText";
import { NeonButton } from "@/components/NeonButton";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { ParticleBackground } from "@/components/ParticleBackground";
import { getHighScores } from "@/lib/storage";

type GameOverScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "GameOver">;
type GameOverScreenRouteProp = RouteProp<RootStackParamList, "GameOver">;

export default function GameOverScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<GameOverScreenNavigationProp>();
  const route = useRoute<GameOverScreenRouteProp>();
  const { score, level, lines } = route.params;
  const [isNewHighScore, setIsNewHighScore] = useState(false);

  useEffect(() => {
    checkHighScore();
  }, []);

  const checkHighScore = async () => {
    const scores = await getHighScores();
    if (scores.length === 0 || score >= scores[0].score) {
      setIsNewHighScore(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handlePlayAgain = () => {
    navigation.replace("Game");
  };

  const handleHome = () => {
    navigation.navigate("Menu");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing["3xl"] }]}>
      <ParticleBackground particleCount={15} />

      <Animated.View entering={ZoomIn.duration(600).delay(200)} style={styles.header}>
        <GlowText size="display" color={GameColors.secondary} glowColor={GameColors.secondary}>
          GAME OVER
        </GlowText>
      </Animated.View>

      {isNewHighScore ? (
        <Animated.View entering={FadeInDown.duration(500).delay(400)} style={styles.newHighScore}>
          <GlowText size="headline" color={GameColors.tertiary} glowColor={GameColors.tertiary}>
            NEW HIGH SCORE!
          </GlowText>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInUp.duration(600).delay(600)} style={styles.scoreContainer}>
        <ScoreDisplay score={score} level={level} lines={lines} />
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(600).delay(800)}
        style={[styles.buttons, { paddingBottom: insets.bottom + Spacing.xl }]}
      >
        <NeonButton
          title="PLAY AGAIN"
          onPress={handlePlayAgain}
          size="large"
          icon="refresh-cw"
          color={GameColors.primary}
          style={styles.button}
        />
        <NeonButton
          title="HOME"
          onPress={handleHome}
          size="medium"
          icon="home"
          color={GameColors.textSecondary}
          variant="outline"
          style={styles.button}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    alignItems: "center",
  },
  header: {
    marginBottom: Spacing.xl,
  },
  newHighScore: {
    marginBottom: Spacing.xl,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: GameColors.tertiary + "20",
    borderWidth: 2,
    borderColor: GameColors.tertiary + "60",
    ...GlowShadow.secondary,
  },
  scoreContainer: {
    flex: 1,
    justifyContent: "center",
  },
  buttons: {
    width: "100%",
    paddingHorizontal: Spacing["3xl"],
    gap: Spacing.lg,
  },
  button: {
    width: "100%",
  },
});
