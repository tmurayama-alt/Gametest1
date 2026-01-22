import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, FlatList, Image, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import Animated, { FadeInUp, FadeIn } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import { GameColors, Spacing, BorderRadius, GlowShadow } from "@/constants/theme";
import { GlowText } from "@/components/GlowText";
import { getHighScores, HighScore } from "@/lib/storage";

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const [scores, setScores] = useState<HighScore[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadScores = useCallback(async () => {
    const data = await getHighScores();
    setScores(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadScores();
  }, [loadScores]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadScores();
    setRefreshing(false);
  }, [loadScores]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "#FFD700";
      case 2:
        return "#C0C0C0";
      case 3:
        return "#CD7F32";
      default:
        return GameColors.textSecondary;
    }
  };

  const renderItem = ({ item, index }: { item: HighScore; index: number }) => {
    const rank = index + 1;
    const rankColor = getRankColor(rank);

    return (
      <Animated.View
        entering={FadeInUp.duration(400).delay(index * 50)}
        style={styles.scoreItem}
      >
        <View style={[styles.rankBadge, { borderColor: rankColor }]}>
          {rank <= 3 ? (
            <Feather name="award" size={20} color={rankColor} />
          ) : (
            <GlowText size="body" color={rankColor}>
              {rank}
            </GlowText>
          )}
        </View>
        <View style={styles.scoreInfo}>
          <GlowText size="headline" color={GameColors.primary}>
            {item.score.toLocaleString()}
          </GlowText>
          <View style={styles.scoreDetails}>
            <GlowText size="caption" color={GameColors.textSecondary}>
              Level {item.level + 1}
            </GlowText>
            <View style={styles.dot} />
            <GlowText size="caption" color={GameColors.textSecondary}>
              {item.lines} lines
            </GlowText>
          </View>
        </View>
        <GlowText size="caption" color={GameColors.textSecondary}>
          {formatDate(item.date)}
        </GlowText>
      </Animated.View>
    );
  };

  const renderEmptyState = () => (
    <Animated.View entering={FadeIn.duration(500)} style={styles.emptyState}>
      <Image
        source={require("../../assets/images/empty-leaderboard.png")}
        style={styles.emptyImage}
        resizeMode="contain"
      />
      <GlowText size="headline" color={GameColors.textSecondary}>
        No Scores Yet
      </GlowText>
      <GlowText size="body" color={GameColors.textSecondary} style={styles.emptySubtext}>
        Play a game to set your first high score!
      </GlowText>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight }]}>
        <View style={styles.loadingContainer}>
          <GlowText size="body" color={GameColors.textSecondary}>
            Loading...
          </GlowText>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
      <FlatList
        data={scores}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.date}-${index}`}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={GameColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  scoreItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: GameColors.surface + "80",
    borderWidth: 1,
    borderColor: GameColors.border,
    ...GlowShadow.subtle,
  },
  rankBadge: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GameColors.background,
    marginRight: Spacing.md,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: GameColors.textSecondary,
    marginHorizontal: Spacing.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  emptyImage: {
    width: 150,
    height: 150,
    marginBottom: Spacing.xl,
    opacity: 0.8,
  },
  emptySubtext: {
    marginTop: Spacing.sm,
    textAlign: "center",
  },
});
