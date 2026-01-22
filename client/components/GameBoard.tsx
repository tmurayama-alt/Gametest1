import React, { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
  FadeIn,
} from "react-native-reanimated";
import { BoardType, CellType } from "@/hooks/useTetrisGame";
import { BOARD_WIDTH, BOARD_HEIGHT, CELL_SIZE, Tetromino, Position } from "@/constants/tetris";
import { GameColors, BorderRadius, GlowShadow } from "@/constants/theme";

interface GameBoardProps {
  board: BoardType;
  currentPiece: Tetromino | null;
  ghostPosition: Position | null;
}

interface CellProps {
  cell: CellType;
  isGhost?: boolean;
  isPiece?: boolean;
  pieceColor?: string;
}

const Cell = React.memo(({ cell, isGhost, isPiece, pieceColor }: CellProps) => {
  const backgroundColor = useMemo(() => {
    if (isPiece && pieceColor) {
      return pieceColor;
    }
    if (isGhost && pieceColor) {
      return pieceColor + "30";
    }
    if (cell) {
      return cell.color;
    }
    return "transparent";
  }, [cell, isGhost, isPiece, pieceColor]);

  const borderColor = useMemo(() => {
    if (isPiece && pieceColor) {
      return pieceColor;
    }
    if (isGhost && pieceColor) {
      return pieceColor + "60";
    }
    if (cell) {
      return cell.color;
    }
    return GameColors.border;
  }, [cell, isGhost, isPiece, pieceColor]);

  return (
    <View
      style={[
        styles.cell,
        {
          backgroundColor,
          borderColor,
          ...(isPiece || cell
            ? {
                shadowColor: pieceColor || cell?.color,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 4,
                elevation: 4,
              }
            : {}),
        },
      ]}
    />
  );
});

export function GameBoard({ board, currentPiece, ghostPosition }: GameBoardProps) {
  const renderBoard = useMemo(() => {
    const cells: React.ReactNode[] = [];

    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        let isPiece = false;
        let isGhost = false;
        let pieceColor: string | undefined;

        if (currentPiece) {
          const { shape, position, color } = currentPiece;
          const pieceY = y - position.y;
          const pieceX = x - position.x;

          if (
            pieceY >= 0 &&
            pieceY < shape.length &&
            pieceX >= 0 &&
            pieceX < shape[pieceY].length &&
            shape[pieceY][pieceX]
          ) {
            isPiece = true;
            pieceColor = color;
          }

          if (ghostPosition && !isPiece) {
            const ghostY = y - ghostPosition.y;
            const ghostX = x - ghostPosition.x;

            if (
              ghostY >= 0 &&
              ghostY < shape.length &&
              ghostX >= 0 &&
              ghostX < shape[ghostY].length &&
              shape[ghostY][ghostX]
            ) {
              isGhost = true;
              pieceColor = color;
            }
          }
        }

        cells.push(
          <Cell
            key={`${y}-${x}`}
            cell={board[y][x]}
            isPiece={isPiece}
            isGhost={isGhost}
            pieceColor={pieceColor}
          />
        );
      }
    }

    return cells;
  }, [board, currentPiece, ghostPosition]);

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <View style={styles.boardWrapper}>
        <View style={styles.board}>{renderBoard}</View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  boardWrapper: {
    padding: 3,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: GameColors.primary,
    backgroundColor: GameColors.background + "CC",
    ...GlowShadow.primary,
  },
  board: {
    width: BOARD_WIDTH * CELL_SIZE,
    height: BOARD_HEIGHT * CELL_SIZE,
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: GameColors.background,
    borderRadius: BorderRadius.xs,
    overflow: "hidden",
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderWidth: 1,
    borderRadius: 2,
  },
});
