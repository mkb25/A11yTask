import React, { useRef, useMemo } from "react";
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { radii, spacing, typography } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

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
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 60,
      bounciness: 0
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 12
    }).start();
  };

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          bg: colors.danger,
          bgPressed: colors.dangerPressed,
          text: colors.priorityText,
          border: "transparent"
        };
      case "success":
        return {
          bg: colors.success,
          bgPressed: colors.successPressed,
          text: colors.priorityText,
          border: "transparent"
        };
      case "secondary":
        return {
          bg: colors.surfaceMuted,
          bgPressed: colors.surfaceActive,
          text: colors.primary,
          border: colors.border
        };
      default: // primary
        return {
          bg: colors.primary,
          bgPressed: colors.primaryPressed,
          text: colors.priorityText,
          border: "transparent"
        };
    }
  };

  const vStyles = getVariantStyles();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled, busy: loading }}
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: pressed ? vStyles.bgPressed : vStyles.bg,
            borderColor: vStyles.border,
            borderWidth: variant === "secondary" ? 1.5 : 0
          },
          disabled && styles.disabled,
          style
        ]}
      >
        <View style={styles.content} pointerEvents="none">
          {loading ? (
            <ActivityIndicator
              color={vStyles.text}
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
                { color: vStyles.text },
                disabled && styles.disabledLabel,
                textStyle
              ]}
            >
              {label}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  disabled: {
    opacity: 0.5
  },
  content: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center"
  },
  label: {
    fontSize: typography.button,
    fontWeight: "700",
    lineHeight: 22,
    textAlign: "center"
  },
  disabledLabel: {
    color: colors.textMuted
  }
});
