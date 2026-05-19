import React, { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import TaskItem from "../components/TaskItem";
import VoiceInputBar from "../components/VoiceInputBar";
import { analyzeTask } from "../services/aiService";
import { useTaskStore } from "../store/useTaskStore";
import { colors, spacing, typography } from "../theme/tokens";

export default function HomeScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const taskSummary = useMemo(() => {
    const openTasks = tasks.filter((task) => !task.completed).length;
    return `${openTasks} open ${openTasks === 1 ? "task" : "tasks"}`;
  }, [tasks]);

  const handleSubmitTask = async (text) => {
    setIsSubmitting(true);

    try {
      Speech.speak("Analyzing task priority.");
      const analysis = await analyzeTask(text);
      const task = addTask(text, analysis);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Speech.speak(`Task added. Priority: ${task.priority}. Category: ${task.category}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderTask = ({ item }) => (
    <TaskItem task={item} onToggle={toggleTask} onDelete={deleteTask} />
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text
          accessible={true}
          accessibilityRole="header"
          allowFontScaling={true}
          maxFontSizeMultiplier={2}
          style={styles.title}
        >
          A11yTask AI
        </Text>
        <Text
          accessible={true}
          accessibilityRole="text"
          accessibilityLabel={`Task summary: ${taskSummary}. Tasks are grouped by priority.`}
          allowFontScaling={true}
          maxFontSizeMultiplier={2}
          style={styles.subtitle}
        >
          {taskSummary} | grouped by priority
        </Text>
      </View>

      <FlatList
        accessibilityRole="list"
        accessible={true}
        accessibilityLabel="Prioritized task list"
        contentContainerStyle={tasks.length === 0 ? styles.emptyListContent : styles.listContent}
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View
            accessible={true}
            accessibilityRole="text"
            accessibilityLabel="No tasks yet. Add one by typing or using the microphone button."
            style={styles.emptyState}
          >
            <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.emptyTitle}>
              No tasks yet
            </Text>
            <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.emptyCopy}>
              Add a task by typing or using voice input. AI will assign priority, category, and time.
            </Text>
          </View>
        }
        initialNumToRender={8}
        removeClippedSubviews={false}
      />

      <VoiceInputBar onSubmitTask={handleSubmitTask} isSubmitting={isSubmitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1
  },
  header: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "900",
    lineHeight: 38
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 24
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.xl
  },
  separator: {
    height: spacing.md
  },
  emptyState: {
    alignItems: "center",
    gap: spacing.sm
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: "800",
    lineHeight: 30,
    textAlign: "center"
  },
  emptyCopy: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 24,
    textAlign: "center"
  }
});
