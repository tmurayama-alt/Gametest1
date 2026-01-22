import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, Switch, TextInput, Image, Modal, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import Animated, { FadeInUp, FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { GameColors, Spacing, BorderRadius, GlowShadow } from "@/constants/theme";
import { GlowText } from "@/components/GlowText";
import { NeonButton } from "@/components/NeonButton";
import {
  getSettings,
  saveSettings,
  getProfile,
  saveProfile,
  clearHighScores,
  Settings,
  Profile,
} from "@/lib/storage";

interface SettingRowProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  delay?: number;
}

function SettingRow({ label, value, onValueChange, delay = 0 }: SettingRowProps) {
  const handleChange = (newValue: boolean) => {
    Haptics.selectionAsync();
    onValueChange(newValue);
  };

  return (
    <Animated.View entering={FadeInUp.duration(400).delay(delay)} style={styles.settingRow}>
      <GlowText size="body" color={GameColors.textPrimary}>
        {label}
      </GlowText>
      <Switch
        value={value}
        onValueChange={handleChange}
        trackColor={{ false: GameColors.border, true: GameColors.primary + "60" }}
        thumbColor={value ? GameColors.primary : GameColors.textSecondary}
        ios_backgroundColor={GameColors.border}
      />
    </Animated.View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const [settings, setSettings] = useState<Settings>({
    soundEnabled: true,
    hapticEnabled: true,
    particlesEnabled: true,
    glowIntensity: 1,
  });
  const [profile, setProfile] = useState<Profile>({
    displayName: "Player",
    avatarIndex: 0,
  });
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [savedSettings, savedProfile] = await Promise.all([
      getSettings(),
      getProfile(),
    ]);
    setSettings(savedSettings);
    setProfile(savedProfile);
    setLoading(false);
  };

  const updateSetting = useCallback(async (key: keyof Settings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await saveSettings({ [key]: value });
  }, [settings]);

  const updateDisplayName = useCallback(async (name: string) => {
    const newProfile = { ...profile, displayName: name };
    setProfile(newProfile);
    await saveProfile({ displayName: name });
  }, [profile]);

  const handleResetScores = useCallback(async () => {
    await clearHighScores();
    setShowResetConfirm(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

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
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + Spacing.xl },
      ]}
    >
      <Animated.View entering={FadeIn.duration(400)} style={styles.section}>
        <GlowText size="caption" color={GameColors.textSecondary} style={styles.sectionTitle}>
          PROFILE
        </GlowText>
        <View style={styles.profileCard}>
          <Image
            source={require("../../assets/images/default-avatar.png")}
            style={styles.avatar}
            resizeMode="cover"
          />
          <View style={styles.profileInfo}>
            <GlowText size="caption" color={GameColors.textSecondary}>
              Display Name
            </GlowText>
            <TextInput
              style={styles.nameInput}
              value={profile.displayName}
              onChangeText={updateDisplayName}
              placeholderTextColor={GameColors.textSecondary}
              maxLength={20}
            />
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeIn.duration(400).delay(100)} style={styles.section}>
        <GlowText size="caption" color={GameColors.textSecondary} style={styles.sectionTitle}>
          GAMEPLAY
        </GlowText>
        <View style={styles.settingsCard}>
          <SettingRow
            label="Haptic Feedback"
            value={settings.hapticEnabled}
            onValueChange={(v) => updateSetting("hapticEnabled", v)}
            delay={150}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Particle Effects"
            value={settings.particlesEnabled}
            onValueChange={(v) => updateSetting("particlesEnabled", v)}
            delay={200}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeIn.duration(400).delay(200)} style={styles.section}>
        <GlowText size="caption" color={GameColors.textSecondary} style={styles.sectionTitle}>
          DATA
        </GlowText>
        <View style={styles.settingsCard}>
          <NeonButton
            title="Reset High Scores"
            onPress={() => setShowResetConfirm(true)}
            color={GameColors.blocks.Z}
            variant="outline"
            size="small"
          />
        </View>
      </Animated.View>

      <Modal
        visible={showResetConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowResetConfirm(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowResetConfirm(false)}
        >
          <View style={styles.confirmCard}>
            <GlowText size="headline" color={GameColors.textPrimary}>
              Reset High Scores?
            </GlowText>
            <GlowText size="body" color={GameColors.textSecondary} style={styles.confirmText}>
              This will permanently delete all your high scores. This action cannot be undone.
            </GlowText>
            <View style={styles.confirmButtons}>
              <NeonButton
                title="Cancel"
                onPress={() => setShowResetConfirm(false)}
                color={GameColors.textSecondary}
                variant="outline"
                size="small"
              />
              <NeonButton
                title="Reset"
                onPress={handleResetScores}
                color={GameColors.blocks.Z}
                size="small"
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAwareScrollViewCompat>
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
  content: {
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: GameColors.surface + "80",
    borderWidth: 1,
    borderColor: GameColors.border,
    ...GlowShadow.subtle,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: GameColors.primary,
    marginRight: Spacing.lg,
  },
  profileInfo: {
    flex: 1,
  },
  nameInput: {
    color: GameColors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: GameColors.border,
    marginTop: Spacing.xs,
  },
  settingsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: GameColors.surface + "80",
    borderWidth: 1,
    borderColor: GameColors.border,
    ...GlowShadow.subtle,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: GameColors.border,
    marginVertical: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing["2xl"],
  },
  confirmCard: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 2,
    borderColor: GameColors.border,
    maxWidth: 320,
    ...GlowShadow.primary,
  },
  confirmText: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
    textAlign: "center",
  },
  confirmButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
});
