import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AccessibleButton from "./AccessibleButton";
import { colors, radii, spacing, typography } from "../theme/tokens";

const priorityStyles = {
  High: { backgroundColor: colors.priorityHighBg },
  Medium: { backgroundColor: colors.priorityMediumBg },
  Low: { backgroundColor: colors.priorityLowBg }
};

export default function TaskItem({ task, onToggle, onDelete }) {
  const completionText = task.completed ? "completed" : "not completed";

  return (
    <View
      accessible={true}
      accessibilityRole="summary"
      accessibilityLabel={`${task.text}. Priority: ${task.priority}. Category: ${task.category}. Estimated time: ${task.estimatedTime}. Task is ${completionText}.`}
      style={[styles.card, task.completed && styles.completedCard]}
    >
      <View style={styles.headerRow}>
        <Pressable
          accessible={true}
          accessibilityRole="checkbox"
          accessibilityLabel={`Mark task ${task.text} as ${task.completed ? "not complete" : "complete"}`}
          accessibilityHint="Double tap to toggle whether this task is complete."
          accessibilityState={{ checked: task.completed }}
          onPress={() => onToggle(task.id)}
          style={({ pressed }) => [styles.checkbox, task.completed && styles.checkedBox, pressed && styles.pressed]}
        >
          <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.checkboxMark}>
            {task.completed ? "On" : ""}
          </Text>
        </Pressable>

        <View style={styles.textGroup}>
          <Text
            allowFontScaling={true}
            maxFontSizeMultiplier={2}
            style={[styles.taskText, task.completed && styles.completedText]}
          >
            {task.text}
          </Text>
          <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.metaText}>
            {task.category} | {task.estimatedTime}
          </Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <View
          accessible={true}
          accessibilityRole="text"
          accessibilityLabel={`Priority: ${task.priority}`}
          style={[styles.badge, priorityStyles[task.priority]]}
        >
          <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.badgeText}>
            {task.priority}
          </Text>
        </View>

        <AccessibleButton
          label="Delete"
          accessibilityLabel={`Delete task ${task.text}`}
          accessibilityHint="Removes this task from your list."
          onPress={() => onDelete(task.id)}
          variant="danger"
          style={styles.deleteButton}
          textStyle={styles.deleteButtonText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg
  },
  completedCard: {
    backgroundColor: "#F0F4F8"
  },
  headerRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.md
  },
  checkbox: {
    alignItems: "center",
    borderColor: colors.primary,
    borderRadius: radii.sm,
    borderWidth: 2,
    height: 44,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    width: 44
  },
  checkedBox: {
    backgroundColor: colors.primary
  },
  pressed: {
    opacity: 0.72
  },
  checkboxMark: {
    color: colors.priorityText,
    fontSize: 11,
    fontWeight: "800",
    lineHeight: 14,
    textAlign: "center"
  },
  textGroup: {
    flex: 1,
    gap: spacing.xs
  },
  taskText: {
    color: colors.text,
    flexShrink: 1,
    fontSize: typography.body,
    fontWeight: "700",
    lineHeight: 24
  },
  completedText: {
    color: colors.textMuted,
    textDecorationLine: "line-through"
  },
  metaText: {
    color: colors.textMuted,
    fontSize: typography.small,
    lineHeight: 20
  },
  footerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md
  },
  badge: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  badgeText: {
    color: colors.priorityText,
    fontSize: typography.small,
    fontWeight: "800",
    lineHeight: 18
  },
  deleteButton: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  deleteButtonText: {
    fontSize: typography.small
  }
});
