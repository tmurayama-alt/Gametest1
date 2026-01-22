import React, { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { TETROMINOS, TetrominoType } from "@/constants/tetris";
import { GameColors, BorderRadius, Spacing, GlowShadow } from "@/constants/theme";
import { GlowText } from "./GlowText";

interface NextPiecePreviewProps {
  pieceType: TetrominoType;
}

const PREVIEW_CELL_SIZE = 20;

export function NextPiecePreview({ pieceType }: NextPiecePreviewProps) {
  const piece = TETROMINOS[pieceType];

  const renderShape = useMemo(() => {
    const cells: React.ReactNode[] = [];
    const shape = piece.shape;

    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          cells.push(
            <View
              key={`${y}-${x}`}
              style={[
                styles.cell,
                {
                  backgroundColor: piece.color,
                  borderColor: piece.color,
                  shadowColor: piece.color,
                  top: y * PREVIEW_CELL_SIZE,
                  left: x * PREVIEW_CELL_SIZE,
                },
              ]}
            />
          );
        }
      }
    }

    return cells;
  }, [piece]);

  const shapeWidth = piece.shape[0].length * PREVIEW_CELL_SIZE;
  const shapeHeight = piece.shape.length * PREVIEW_CELL_SIZE;

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.container}>
      <GlowText size="caption" color={GameColors.textSecondary}>
        NEXT
      </GlowText>
      <View style={styles.previewBox}>
        <View
          style={[
            styles.shapeContainer,
            {
              width: shapeWidth,
              height: shapeHeight,
            },
          ]}
        >
          {renderShape}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  previewBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: GameColors.border,
    backgroundColor: GameColors.surface + "80",
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
    ...GlowShadow.subtle,
  },
  shapeContainer: {
    position: "relative",
  },
  cell: {
    position: "absolute",
    width: PREVIEW_CELL_SIZE,
    height: PREVIEW_CELL_SIZE,
    borderWidth: 1,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
});
