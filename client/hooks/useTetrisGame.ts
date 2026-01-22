import { useState, useCallback, useEffect, useRef } from "react";
import * as Haptics from "expo-haptics";
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  TETROMINOS,
  TETROMINO_TYPES,
  TetrominoType,
  Tetromino,
  Position,
  POINTS,
  LEVEL_SPEEDS,
  LINES_PER_LEVEL,
} from "@/constants/tetris";

export type CellType = { color: string } | null;
export type BoardType = CellType[][];

const createEmptyBoard = (): BoardType => {
  return Array(BOARD_HEIGHT)
    .fill(null)
    .map(() => Array(BOARD_WIDTH).fill(null));
};

const getRandomTetromino = (): TetrominoType => {
  return TETROMINO_TYPES[Math.floor(Math.random() * TETROMINO_TYPES.length)];
};

const createTetromino = (type: TetrominoType): Tetromino => {
  const { shape, color } = TETROMINOS[type];
  return {
    type,
    shape,
    color,
    position: {
      x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
      y: 0,
    },
  };
};

const rotateMatrix = (matrix: number[][]): number[][] => {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = Array(cols)
    .fill(null)
    .map(() => Array(rows).fill(0));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = matrix[r][c];
    }
  }
  return rotated;
};

const isValidPosition = (
  board: BoardType,
  shape: number[][],
  position: Position
): boolean => {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const newX = position.x + c;
        const newY = position.y + r;

        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return false;
        }
        if (newY >= 0 && board[newY][newX]) {
          return false;
        }
      }
    }
  }
  return true;
};

const mergePieceToBoard = (
  board: BoardType,
  piece: Tetromino
): BoardType => {
  const newBoard = board.map((row) => [...row]);
  const { shape, position, color } = piece;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const y = position.y + r;
        const x = position.x + c;
        if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
          newBoard[y][x] = { color };
        }
      }
    }
  }
  return newBoard;
};

const clearLines = (board: BoardType): { newBoard: BoardType; linesCleared: number } => {
  const newBoard = board.filter((row) => row.some((cell) => !cell));
  const linesCleared = BOARD_HEIGHT - newBoard.length;

  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null));
  }

  return { newBoard, linesCleared };
};

const calculateScore = (linesCleared: number, level: number): number => {
  const basePoints = {
    1: POINTS.SINGLE,
    2: POINTS.DOUBLE,
    3: POINTS.TRIPLE,
    4: POINTS.TETRIS,
  }[linesCleared] || 0;

  return basePoints * (level + 1);
};

export interface GameState {
  board: BoardType;
  currentPiece: Tetromino | null;
  nextPiece: TetrominoType;
  score: number;
  level: number;
  lines: number;
  isPlaying: boolean;
  isPaused: boolean;
  isGameOver: boolean;
}

export function useTetrisGame() {
  const [gameState, setGameState] = useState<GameState>({
    board: createEmptyBoard(),
    currentPiece: null,
    nextPiece: getRandomTetromino(),
    score: 0,
    level: 0,
    lines: 0,
    isPlaying: false,
    isPaused: false,
    isGameOver: false,
  });

  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dropTimeRef = useRef<number>(LEVEL_SPEEDS[0]);

  const startGame = useCallback(() => {
    const firstPiece = createTetromino(getRandomTetromino());
    setGameState({
      board: createEmptyBoard(),
      currentPiece: firstPiece,
      nextPiece: getRandomTetromino(),
      score: 0,
      level: 0,
      lines: 0,
      isPlaying: true,
      isPaused: false,
      isGameOver: false,
    });
    dropTimeRef.current = LEVEL_SPEEDS[0];
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const pauseGame = useCallback(() => {
    setGameState((prev) => ({ ...prev, isPaused: true }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const resumeGame = useCallback(() => {
    setGameState((prev) => ({ ...prev, isPaused: false }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const endGame = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      isPlaying: false,
      isGameOver: true,
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }, []);

  const spawnNextPiece = useCallback(() => {
    setGameState((prev) => {
      const newPiece = createTetromino(prev.nextPiece);
      
      if (!isValidPosition(prev.board, newPiece.shape, newPiece.position)) {
        return {
          ...prev,
          isPlaying: false,
          isGameOver: true,
        };
      }

      return {
        ...prev,
        currentPiece: newPiece,
        nextPiece: getRandomTetromino(),
      };
    });
  }, []);

  const lockPiece = useCallback(() => {
    setGameState((prev) => {
      if (!prev.currentPiece) return prev;

      const newBoard = mergePieceToBoard(prev.board, prev.currentPiece);
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard);
      
      const newLines = prev.lines + linesCleared;
      const newLevel = Math.floor(newLines / LINES_PER_LEVEL);
      const addedScore = calculateScore(linesCleared, prev.level);

      if (linesCleared > 0) {
        if (linesCleared === 4) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      }

      dropTimeRef.current = LEVEL_SPEEDS[Math.min(newLevel, LEVEL_SPEEDS.length - 1)];

      const nextPiece = createTetromino(prev.nextPiece);
      
      if (!isValidPosition(clearedBoard, nextPiece.shape, nextPiece.position)) {
        return {
          ...prev,
          board: clearedBoard,
          currentPiece: null,
          score: prev.score + addedScore,
          lines: newLines,
          level: newLevel,
          isPlaying: false,
          isGameOver: true,
        };
      }

      return {
        ...prev,
        board: clearedBoard,
        currentPiece: nextPiece,
        nextPiece: getRandomTetromino(),
        score: prev.score + addedScore,
        lines: newLines,
        level: newLevel,
      };
    });
  }, []);

  const moveLeft = useCallback(() => {
    setGameState((prev) => {
      if (!prev.currentPiece || prev.isPaused || !prev.isPlaying) return prev;

      const newPosition = {
        ...prev.currentPiece.position,
        x: prev.currentPiece.position.x - 1,
      };

      if (isValidPosition(prev.board, prev.currentPiece.shape, newPosition)) {
        Haptics.selectionAsync();
        return {
          ...prev,
          currentPiece: { ...prev.currentPiece, position: newPosition },
        };
      }
      return prev;
    });
  }, []);

  const moveRight = useCallback(() => {
    setGameState((prev) => {
      if (!prev.currentPiece || prev.isPaused || !prev.isPlaying) return prev;

      const newPosition = {
        ...prev.currentPiece.position,
        x: prev.currentPiece.position.x + 1,
      };

      if (isValidPosition(prev.board, prev.currentPiece.shape, newPosition)) {
        Haptics.selectionAsync();
        return {
          ...prev,
          currentPiece: { ...prev.currentPiece, position: newPosition },
        };
      }
      return prev;
    });
  }, []);

  const moveDown = useCallback((): boolean => {
    let moved = false;
    setGameState((prev) => {
      if (!prev.currentPiece || prev.isPaused || !prev.isPlaying) return prev;

      const newPosition = {
        ...prev.currentPiece.position,
        y: prev.currentPiece.position.y + 1,
      };

      if (isValidPosition(prev.board, prev.currentPiece.shape, newPosition)) {
        moved = true;
        return {
          ...prev,
          currentPiece: { ...prev.currentPiece, position: newPosition },
        };
      }
      return prev;
    });
    return moved;
  }, []);

  const softDrop = useCallback(() => {
    const moved = moveDown();
    if (moved) {
      setGameState((prev) => ({
        ...prev,
        score: prev.score + POINTS.SOFT_DROP,
      }));
    }
  }, [moveDown]);

  const hardDrop = useCallback(() => {
    setGameState((prev) => {
      if (!prev.currentPiece || prev.isPaused || !prev.isPlaying) return prev;

      let dropDistance = 0;
      let newY = prev.currentPiece.position.y;

      while (
        isValidPosition(prev.board, prev.currentPiece.shape, {
          ...prev.currentPiece.position,
          y: newY + 1,
        })
      ) {
        newY++;
        dropDistance++;
      }

      const droppedPiece = {
        ...prev.currentPiece,
        position: { ...prev.currentPiece.position, y: newY },
      };

      const newBoard = mergePieceToBoard(prev.board, droppedPiece);
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard);
      
      const newLines = prev.lines + linesCleared;
      const newLevel = Math.floor(newLines / LINES_PER_LEVEL);
      const lineScore = calculateScore(linesCleared, prev.level);
      const dropScore = dropDistance * POINTS.HARD_DROP;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      if (linesCleared === 4) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      dropTimeRef.current = LEVEL_SPEEDS[Math.min(newLevel, LEVEL_SPEEDS.length - 1)];

      const nextPiece = createTetromino(prev.nextPiece);
      
      if (!isValidPosition(clearedBoard, nextPiece.shape, nextPiece.position)) {
        return {
          ...prev,
          board: clearedBoard,
          currentPiece: null,
          score: prev.score + lineScore + dropScore,
          lines: newLines,
          level: newLevel,
          isPlaying: false,
          isGameOver: true,
        };
      }

      return {
        ...prev,
        board: clearedBoard,
        currentPiece: nextPiece,
        nextPiece: getRandomTetromino(),
        score: prev.score + lineScore + dropScore,
        lines: newLines,
        level: newLevel,
      };
    });
  }, []);

  const rotate = useCallback(() => {
    setGameState((prev) => {
      if (!prev.currentPiece || prev.isPaused || !prev.isPlaying) return prev;

      const rotatedShape = rotateMatrix(prev.currentPiece.shape);
      
      const kicks = [
        { x: 0, y: 0 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: -1 },
        { x: -2, y: 0 },
        { x: 2, y: 0 },
      ];

      for (const kick of kicks) {
        const newPosition = {
          x: prev.currentPiece.position.x + kick.x,
          y: prev.currentPiece.position.y + kick.y,
        };

        if (isValidPosition(prev.board, rotatedShape, newPosition)) {
          Haptics.selectionAsync();
          return {
            ...prev,
            currentPiece: {
              ...prev.currentPiece,
              shape: rotatedShape,
              position: newPosition,
            },
          };
        }
      }

      return prev;
    });
  }, []);

  const getGhostPosition = useCallback((): Position | null => {
    if (!gameState.currentPiece) return null;

    let ghostY = gameState.currentPiece.position.y;
    while (
      isValidPosition(gameState.board, gameState.currentPiece.shape, {
        ...gameState.currentPiece.position,
        y: ghostY + 1,
      })
    ) {
      ghostY++;
    }

    return { x: gameState.currentPiece.position.x, y: ghostY };
  }, [gameState.board, gameState.currentPiece]);

  useEffect(() => {
    if (gameState.isPlaying && !gameState.isPaused && gameState.currentPiece) {
      gameLoopRef.current = setInterval(() => {
        setGameState((prev) => {
          if (!prev.currentPiece || prev.isPaused || !prev.isPlaying) return prev;

          const newPosition = {
            ...prev.currentPiece.position,
            y: prev.currentPiece.position.y + 1,
          };

          if (isValidPosition(prev.board, prev.currentPiece.shape, newPosition)) {
            return {
              ...prev,
              currentPiece: { ...prev.currentPiece, position: newPosition },
            };
          }

          const newBoard = mergePieceToBoard(prev.board, prev.currentPiece);
          const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard);
          
          const newLines = prev.lines + linesCleared;
          const newLevel = Math.floor(newLines / LINES_PER_LEVEL);
          const addedScore = calculateScore(linesCleared, prev.level);

          if (linesCleared > 0) {
            if (linesCleared === 4) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } else {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
          }

          dropTimeRef.current = LEVEL_SPEEDS[Math.min(newLevel, LEVEL_SPEEDS.length - 1)];

          const nextPiece = createTetromino(prev.nextPiece);
          
          if (!isValidPosition(clearedBoard, nextPiece.shape, nextPiece.position)) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return {
              ...prev,
              board: clearedBoard,
              currentPiece: null,
              score: prev.score + addedScore,
              lines: newLines,
              level: newLevel,
              isPlaying: false,
              isGameOver: true,
            };
          }

          return {
            ...prev,
            board: clearedBoard,
            currentPiece: nextPiece,
            nextPiece: getRandomTetromino(),
            score: prev.score + addedScore,
            lines: newLines,
            level: newLevel,
          };
        });
      }, dropTimeRef.current);
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameState.isPlaying, gameState.isPaused, gameState.level]);

  return {
    gameState,
    actions: {
      startGame,
      pauseGame,
      resumeGame,
      endGame,
      moveLeft,
      moveRight,
      moveDown,
      softDrop,
      hardDrop,
      rotate,
    },
    getGhostPosition,
  };
}
