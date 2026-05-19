import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing, typography } from "../theme/tokens";

export default function AccessibleButton({
  label,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  disabled = false,
  loading = false,
  variant = "primary",
  icon,
  style,
  textStyle
}) {
  const isDanger = variant === "danger";
  const isSecondary = variant === "secondary";

  return (
    <Pressable
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isDanger && styles.dangerButton,
        isSecondary && styles.secondaryButton,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style
      ]}
    >
      <View style={styles.content} pointerEvents="none">
        {loading ? (
          <ActivityIndicator
            color={isSecondary ? colors.primary : colors.priorityText}
            accessible={false}
          />
        ) : (
          icon
        )}
        {label ? (
          <Text
            allowFontScaling={true}
            maxFontSizeMultiplier={2}
            style={[
              styles.label,
              isSecondary && styles.secondaryLabel,
              disabled && styles.disabledLabel,
              textStyle
            ]}
          >
            {label}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary
  },
  dangerButton: {
    backgroundColor: colors.danger
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 2
  },
  pressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.98 }]
  },
  disabled: {
    opacity: 0.55
  },
  content: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center"
  },
  label: {
    color: colors.priorityText,
    fontSize: typography.button,
    fontWeight: "700",
    lineHeight: 22,
    textAlign: "center"
  },
  secondaryLabel: {
    color: colors.primary
  },
  disabledLabel: {
    color: colors.surfaceMuted
  }
});
