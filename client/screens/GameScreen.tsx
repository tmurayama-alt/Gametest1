import React, { useEffect, useCallback, useState } from "react";
import { View, StyleSheet, Modal, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeIn, FadeInDown, FadeOut, SlideInUp } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useTetrisGame } from "@/hooks/useTetrisGame";
import { GameColors, Spacing, BorderRadius, GlowShadow } from "@/constants/theme";
import { GameBoard } from "@/components/GameBoard";
import { GameControls } from "@/components/GameControls";
import { NextPiecePreview } from "@/components/NextPiecePreview";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { GlowText } from "@/components/GlowText";
import { NeonButton } from "@/components/NeonButton";
import { saveHighScore } from "@/lib/storage";

type GameScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Game">;

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<GameScreenNavigationProp>();
  const { gameState, actions, getGhostPosition } = useTetrisGame();
  const [showPauseModal, setShowPauseModal] = useState(false);

  useEffect(() => {
    actions.startGame();
  }, []);

  useEffect(() => {
    if (gameState.isGameOver && gameState.score > 0) {
      saveHighScore({
        score: gameState.score,
        level: gameState.level,
        lines: gameState.lines,
        date: new Date().toISOString(),
      });
      navigation.replace("GameOver", {
        score: gameState.score,
        level: gameState.level,
        lines: gameState.lines,
      });
    }
  }, [gameState.isGameOver, gameState.score, gameState.level, gameState.lines, navigation]);

  const handlePause = useCallback(() => {
    actions.pauseGame();
    setShowPauseModal(true);
  }, [actions]);

  const handleResume = useCallback(() => {
    setShowPauseModal(false);
    actions.resumeGame();
  }, [actions]);

  const handleRestart = useCallback(() => {
    setShowPauseModal(false);
    actions.startGame();
  }, [actions]);

  const handleQuit = useCallback(() => {
    setShowPauseModal(false);
    navigation.goBack();
  }, [navigation]);

  const ghostPosition = getGhostPosition();

  return (
    <View style={[styles.container, { paddingTop: headerHeight + Spacing.md }]}>
      <ScoreDisplay
        score={gameState.score}
        level={gameState.level}
        lines={gameState.lines}
        compact
      />

      <View style={styles.gameArea}>
        <View style={styles.boardContainer}>
          <GameBoard
            board={gameState.board}
            currentPiece={gameState.currentPiece}
            ghostPosition={ghostPosition}
          />
        </View>
        <View style={styles.sidePanel}>
          <NextPiecePreview pieceType={gameState.nextPiece} />
        </View>
      </View>

      <View style={[styles.controlsContainer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <GameControls
          onMoveLeft={actions.moveLeft}
          onMoveRight={actions.moveRight}
          onRotate={actions.rotate}
          onSoftDrop={actions.softDrop}
          onHardDrop={actions.hardDrop}
          disabled={gameState.isPaused || !gameState.isPlaying}
        />
      </View>

      <Pressable
        style={[styles.pauseButton, { top: headerHeight + Spacing.sm, right: Spacing.lg }]}
        onPress={handlePause}
      >
        <Feather name="pause" size={24} color={GameColors.primary} />
      </Pressable>

      <Modal
        visible={showPauseModal}
        transparent
        animationType="fade"
        onRequestClose={handleResume}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={SlideInUp.duration(300)} style={styles.pauseCard}>
            <GlowText size="title" color={GameColors.primary}>
              PAUSED
            </GlowText>
            <View style={styles.pauseButtons}>
              <NeonButton
                title="RESUME"
                onPress={handleResume}
                icon="play"
                color={GameColors.primary}
              />
              <NeonButton
                title="RESTART"
                onPress={handleRestart}
                icon="refresh-cw"
                color={GameColors.tertiary}
              />
              <NeonButton
                title="QUIT"
                onPress={handleQuit}
                icon="home"
                color={GameColors.textSecondary}
                variant="outline"
              />
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  gameArea: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  boardContainer: {
    alignItems: "center",
  },
  sidePanel: {
    justifyContent: "flex-start",
    paddingTop: Spacing.xl,
  },
  controlsContainer: {
    paddingTop: Spacing.lg,
  },
  pauseButton: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: GameColors.surface + "80",
    borderWidth: 2,
    borderColor: GameColors.primary + "60",
    alignItems: "center",
    justifyContent: "center",
    ...GlowShadow.subtle,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing["2xl"],
  },
  pauseCard: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 2,
    borderColor: GameColors.border,
    minWidth: 280,
    ...GlowShadow.primary,
  },
  pauseButtons: {
    marginTop: Spacing["2xl"],
    gap: Spacing.md,
    width: "100%",
  },
});
