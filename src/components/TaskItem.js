import React, { useEffect, useState, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import AccessibleButton from "./AccessibleButton";
import { useTaskStore } from "../store/useTaskStore";
import { radii, spacing, typography } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export default function TaskItem({ task, onToggle, onDelete }) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const priorityStyles = useMemo(() => ({
    High: { backgroundColor: colors.priorityHighBg },
    Medium: { backgroundColor: colors.priorityMediumBg },
    Low: { backgroundColor: colors.priorityLowBg }
  }), [colors]);
  const priorityBorderColors = useMemo(() => ({
    High: colors.priorityHighBg,
    Medium: colors.priorityMediumBg,
    Low: colors.priorityLowBg
  }), [colors]);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechRate = useTaskStore((state) => state.speechRate);
  const speechPitch = useTaskStore((state) => state.speechPitch);

  useEffect(() => {
    return () => {
      // Abort speech if component unmounts
      Speech.stop();
    };
  }, []);

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    const completionText = task.completed ? "completed" : "not completed";
    const speakText = `${task.text}. Priority: ${task.priority}. Category: ${task.category}. Estimated time: ${task.estimatedTime}. Task is ${completionText}.`;

    Speech.speak(speakText, {
      rate: speechRate,
      pitch: speechPitch,
      language: "en-US",
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false)
    });
  };

  return (
    <View
      style={[
        styles.card,
        { borderLeftColor: priorityBorderColors[task.priority] },
        task.completed && styles.completedCard
      ]}
    >
      <View style={styles.headerRow}>
        <Pressable
          accessible={true}
          accessibilityRole="checkbox"
          accessibilityLabel={`Mark task "${task.text}" as ${task.completed ? "not complete" : "complete"}`}
          accessibilityHint="Double tap to toggle whether this task is complete."
          accessibilityState={{ checked: task.completed }}
          onPress={() => onToggle(task.id)}
          style={({ pressed }) => [
            styles.checkbox,
            task.completed && styles.checkedBox,
            pressed && styles.pressed
          ]}
        >
          {task.completed && (
            <Ionicons name="checkmark" size={18} color={colors.priorityText} />
          )}
        </Pressable>

        <View style={styles.textGroup}>
          <Text
            allowFontScaling={true}
            maxFontSizeMultiplier={2}
            style={[styles.taskText, task.completed && styles.completedText]}
          >
            {task.text}
          </Text>
          
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="folder-outline" size={13} color={colors.textMuted} />
              <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.metaText}>
                {task.category}
              </Text>
            </View>
            <Text style={styles.metaDivider}>•</Text>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={13} color={colors.textMuted} />
              <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.metaText}>
                {task.estimatedTime}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footerRow}>
        <View style={[styles.badge, priorityStyles[task.priority]]}>
          <Ionicons
            name={
              task.priority === "High"
                ? "alert-circle"
                : task.priority === "Medium"
                  ? "help-circle"
                  : "checkmark-circle"
            }
            size={13}
            color={colors.priorityText}
            style={styles.badgeIcon}
          />
          <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.badgeText}>
            {task.priority} Priority
          </Text>
        </View>

        <View style={styles.actionGroup}>
          <AccessibleButton
            accessibilityLabel={isSpeaking ? `Stop speaking task "${task.text}"` : `Read aloud task "${task.text}"`}
            accessibilityHint="Reads the task text and metadata aloud."
            onPress={handleToggleSpeak}
            variant="secondary"
            style={styles.speakButton}
            icon={
              <Ionicons
                name={isSpeaking ? "volume-mute" : "volume-high"}
                size={16}
                color={colors.primary}
              />
            }
          />

          <AccessibleButton
            accessibilityLabel={`Delete task "${task.text}"`}
            accessibilityHint="Removes this task from your list."
            onPress={() => onDelete(task.id)}
            variant="danger"
            style={styles.deleteButton}
            icon={
              <Ionicons name="trash-outline" size={16} color={colors.priorityText} />
            }
          />
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderLeftWidth: 5,
    gap: spacing.md,
    padding: spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3
  },
  completedCard: {
    backgroundColor: colors.surfaceMuted,
    borderLeftColor: colors.border,
    opacity: 0.6
  },
  headerRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.md
  },
  checkbox: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 2,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  checkedBox: {
    backgroundColor: colors.success,
    borderColor: colors.success
  },
  pressed: {
    opacity: 0.7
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
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: 2
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs
  },
  metaDivider: {
    color: colors.textMuted,
    fontSize: typography.small
  },
  metaText: {
    color: colors.textMuted,
    fontSize: typography.small,
    lineHeight: 18
  },
  footerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: spacing.md,
    marginTop: spacing.xs
  },
  badge: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs
  },
  badgeIcon: {
    marginRight: -1
  },
  badgeText: {
    color: colors.priorityText,
    fontSize: typography.small,
    fontWeight: "800",
    lineHeight: 18
  },
  actionGroup: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center"
  },
  speakButton: {
    minHeight: 36,
    minWidth: 36,
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    paddingHorizontal: 0,
    paddingVertical: 0
  },
  deleteButton: {
    minHeight: 36,
    minWidth: 36,
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    paddingHorizontal: 0,
    paddingVertical: 0
  }
});


