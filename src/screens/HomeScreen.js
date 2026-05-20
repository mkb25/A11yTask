import React, { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { Ionicons } from "@expo/vector-icons";
import TaskItem from "../components/TaskItem";
import VoiceInputBar from "../components/VoiceInputBar";
import { analyzeTask } from "../services/aiService";
import { useTaskStore } from "../store/useTaskStore";
import { spacing, typography, radii } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export default function HomeScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const clearCompleted = useTaskStore((state) => state.clearCompleted);
  
  const voiceFeedbackEnabled = useTaskStore((state) => state.voiceFeedbackEnabled);
  const speechRate = useTaskStore((state) => state.speechRate);
  const speechPitch = useTaskStore((state) => state.speechPitch);
  const themeMode = useTaskStore((state) => state.themeMode);
  
  const setVoiceFeedbackEnabled = useTaskStore((state) => state.setVoiceFeedbackEnabled);
  const setSpeechRate = useTaskStore((state) => state.setSpeechRate);
  const setSpeechPitch = useTaskStore((state) => state.setSpeechPitch);
  const setThemeMode = useTaskStore((state) => state.setThemeMode);

  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [isSpeakingAll, setIsSpeakingAll] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const totalTasksCount = tasks.length;
  const completedTasksCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const completionRate = useMemo(() => {
    return totalTasksCount > 0 ? completedTasksCount / totalTasksCount : 0;
  }, [totalTasksCount, completedTasksCount]);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = selectedPriority === "All" || task.priority === selectedPriority;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchQuery, selectedPriority]);

  const handleSubmitTask = async (text) => {
    setIsSubmitting(true);
    try {
      if (voiceFeedbackEnabled) {
        Speech.speak("Analyzing task priority.", {
          rate: speechRate,
          pitch: speechPitch,
          language: "en-US"
        });
      }
      const analysis = await analyzeTask(text);
      const task = addTask(text, analysis);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (voiceFeedbackEnabled) {
        Speech.speak(`Task added. Priority: ${task.priority}. Category: ${task.category}.`, {
          rate: speechRate,
          pitch: speechPitch,
          language: "en-US"
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearCompleted = () => {
    if (completedTasksCount === 0) return;
    clearCompleted();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    if (voiceFeedbackEnabled) {
      Speech.speak("Completed tasks cleared.", {
        rate: speechRate,
        pitch: speechPitch,
        language: "en-US"
      });
    }
  };

  const handleToggleSpeakAll = () => {
    if (isSpeakingAll) {
      Speech.stop();
      setIsSpeakingAll(false);
      return;
    }

    if (filteredTasks.length === 0) {
      Speech.speak("There are no tasks in the current filtered list.", {
        rate: speechRate,
        pitch: speechPitch,
        language: "en-US"
      });
      return;
    }

    setIsSpeakingAll(true);
    const count = filteredTasks.length;
    let speechText = `You have ${count} ${count === 1 ? "task" : "tasks"} in your filtered list. `;
    
    filteredTasks.forEach((task, idx) => {
      const completionText = task.completed ? "completed" : "not completed";
      speechText += `Task ${idx + 1}: ${task.text}. Priority: ${task.priority}. Category: ${task.category}. Status: ${completionText}. `;
    });

    Speech.speak(speechText, {
      rate: speechRate,
      pitch: speechPitch,
      language: "en-US",
      onDone: () => setIsSpeakingAll(false),
      onStopped: () => setIsSpeakingAll(false),
      onError: () => setIsSpeakingAll(false)
    });
  };

  const renderTask = ({ item }) => (
    <TaskItem task={item} onToggle={toggleTask} onDelete={deleteTask} />
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text
              accessible={true}
              accessibilityRole="header"
              allowFontScaling={true}
              maxFontSizeMultiplier={2}
              style={styles.title}
            >
              A11yTask <Text style={styles.titleAi}>AI</Text>
            </Text>
            <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.subtitle}>
              Prioritized Task Intelligence
            </Text>
          </View>
          
          <View style={styles.headerActions}>
            <Pressable
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={showSettings ? "Close voice settings" : "Open voice settings"}
              accessibilityHint="Double tap to toggle the voice feedback and speech settings panel."
              onPress={() => {
                setShowSettings(!showSettings);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [
                styles.headerActionButton,
                pressed && styles.pressed,
                showSettings && styles.headerActionButtonActive
              ]}
            >
              <Ionicons
                name="options-outline"
                size={15}
                color={showSettings ? colors.priorityText : colors.primary}
              />
            </Pressable>

            <Pressable
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={isSpeakingAll ? "Stop reading tasks" : "Read aloud tasks in this list"}
              accessibilityHint="Reads the current task list using text to speech."
              onPress={handleToggleSpeakAll}
              style={({ pressed }) => [
                styles.headerActionButton,
                pressed && styles.pressed,
                isSpeakingAll && styles.headerActionButtonActive
              ]}
            >
              <Ionicons
                name={isSpeakingAll ? "volume-mute-outline" : "volume-high-outline"}
                size={15}
                color={isSpeakingAll ? colors.priorityText : colors.primary}
              />
              <Text style={[styles.headerActionText, isSpeakingAll && styles.headerActionTextActive]}>
                {isSpeakingAll ? "Stop" : "Read List"}
              </Text>
            </Pressable>

            {completedTasksCount > 0 && (
              <Pressable
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Clear all completed tasks"
                accessibilityHint="Removes all checked tasks from your list."
                onPress={handleClearCompleted}
                style={({ pressed }) => [
                  styles.clearAllButton,
                  pressed && styles.pressed
                ]}
              >
                <Ionicons name="trash-bin-outline" size={15} color={colors.danger} />
                <Text style={styles.clearAllText}>Clear Done</Text>
              </Pressable>
            )}
          </View>
        </View>

        {showSettings && (
          <View style={styles.settingsPanel}>
            <Text style={styles.settingsHeader}>App Options</Text>
            
            <View style={styles.settingRow}>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Theme Mode</Text>
                <Text style={styles.settingDescription}>Application appearance.</Text>
              </View>
              <View style={styles.segmentedRow}>
                {["system", "light", "dark"].map((mode) => {
                  const isActive = themeMode === mode;
                  const label = mode.charAt(0).toUpperCase() + mode.slice(1);
                  return (
                    <Pressable
                      key={mode}
                      onPress={() => {
                        setThemeMode(mode);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      style={[styles.segmentedTab, isActive && styles.segmentedTabActive]}
                    >
                      <Text style={[styles.segmentedTabText, isActive && styles.segmentedTabTextActive]}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Automatic Voice Feedback</Text>
                <Text style={styles.settingDescription}>Speak aloud task priorities, additions, and clears automatically.</Text>
              </View>
              <Pressable
                accessible={true}
                accessibilityRole="switch"
                accessibilityLabel="Toggle automatic voice feedback"
                accessibilityState={{ checked: voiceFeedbackEnabled }}
                onPress={() => {
                  setVoiceFeedbackEnabled(!voiceFeedbackEnabled);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
                style={[
                  styles.switchButton,
                  voiceFeedbackEnabled ? styles.switchButtonActive : styles.switchButtonInactive
                ]}
              >
                <View style={[
                  styles.switchKnob,
                  voiceFeedbackEnabled ? styles.switchKnobActive : styles.switchKnobInactive
                ]} />
              </Pressable>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Speech Rate</Text>
                <Text style={styles.settingDescription}>Speed of spoken narration.</Text>
              </View>
              <View style={styles.segmentedRow}>
                {[0.75, 1.0, 1.25].map((rate) => {
                  const isActive = speechRate === rate;
                  const label = rate === 1.0 ? "Normal" : `${rate}x`;
                  return (
                    <Pressable
                      key={rate}
                      onPress={() => {
                        setSpeechRate(rate);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      style={[styles.segmentedTab, isActive && styles.segmentedTabActive]}
                    >
                      <Text style={[styles.segmentedTabText, isActive && styles.segmentedTabTextActive]}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Voice Pitch</Text>
                <Text style={styles.settingDescription}>Tone of the synthesized voice.</Text>
              </View>
              <View style={styles.segmentedRow}>
                {[0.5, 1.0, 1.5].map((pitch) => {
                  const isActive = speechPitch === pitch;
                  const label = pitch === 0.5 ? "Deep" : pitch === 1.5 ? "High" : "Normal";
                  return (
                    <Pressable
                      key={pitch}
                      onPress={() => {
                        setSpeechPitch(pitch);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      style={[styles.segmentedTab, isActive && styles.segmentedTabActive]}
                    >
                      <Text style={[styles.segmentedTabText, isActive && styles.segmentedTabTextActive]}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {totalTasksCount > 0 && (
          <View style={styles.progressCard}>
            <View style={styles.progressTextRow}>
              <Text style={styles.progressLabel}>Completion Progress</Text>
              <Text style={styles.progressValue}>
                {completedTasksCount} of {totalTasksCount} completed
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${completionRate * 100}%` }
                ]}
              />
            </View>
          </View>
        )}

        <View style={styles.searchAndFilterContainer}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={16} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              accessible={true}
              accessibilityLabel="Search tasks"
              accessibilityHint="Type to filter tasks in your list."
              allowFontScaling={true}
              maxFontSizeMultiplier={2}
              style={styles.searchInput}
              placeholder="Search tasks..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable
                accessibilityLabel="Clear search text"
                onPress={() => setSearchQuery("")}
                style={styles.clearSearchButton}
              >
                <Ionicons name="close-circle" size={16} color={colors.textMuted} />
              </Pressable>
            )}
          </View>

          <View style={styles.filterRow}>
            {["All", "High", "Medium", "Low"].map((p) => {
              const isActive = selectedPriority === p;
              return (
                <Pressable
                  key={p}
                  accessible={true}
                  accessibilityRole="tab"
                  accessibilityLabel={`Filter priority ${p}`}
                  accessibilityState={{ selected: isActive }}
                  onPress={() => {
                    setSelectedPriority(p);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[
                    styles.filterTab,
                    isActive && styles.filterTabActive
                  ]}
                >
                  <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                    {p}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <FlatList
        accessibilityRole="list"
        accessible={true}
        accessibilityLabel="Prioritized task list"
        contentContainerStyle={
          filteredTasks.length === 0 ? styles.emptyListContent : styles.listContent
        }
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBg}>
              <Ionicons
                name={searchQuery ? "search-outline" : "clipboard-outline"}
                size={44}
                color={colors.primary}
              />
            </View>
            <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.emptyTitle}>
              {searchQuery ? "No matches found" : "All clean!"}
            </Text>
            <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.emptyCopy}>
              {searchQuery
                ? "Try searching for another keyword or check your filters."
                : "Add a task using voice dictation or text. Your AI assistant will automatically prioritize and categorize it."}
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

const createStyles = (colors) => StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1
  },
  header: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "950",
    lineHeight: 34
  },
  titleAi: {
    color: colors.primary
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.small,
    lineHeight: 18,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 2
  },
  headerActions: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center"
  },
  headerActionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  headerActionButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  headerActionText: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: "700"
  },
  headerActionTextActive: {
    color: colors.priorityText
  },
  clearAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  clearAllText: {
    color: colors.danger,
    fontSize: typography.small,
    fontWeight: "700"
  },
  pressed: {
    opacity: 0.7
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2
  },
  progressTextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  progressLabel: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: "800"
  },
  progressValue: {
    color: colors.textMuted,
    fontSize: typography.small,
    fontWeight: "700"
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    overflow: "hidden"
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.success,
    borderRadius: radii.pill
  },
  searchAndFilterContainer: {
    gap: spacing.sm,
    marginTop: spacing.xs
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    height: 44
  },
  searchIcon: {
    marginRight: spacing.sm
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: typography.small,
    fontWeight: "600",
    height: "100%",
    padding: 0
  },
  clearSearchButton: {
    padding: spacing.xs
  },
  filterRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  filterTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1.5
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  filterTabText: {
    color: colors.textMuted,
    fontSize: typography.small,
    fontWeight: "700"
  },
  filterTabTextActive: {
    color: colors.priorityText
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
    gap: spacing.md,
    paddingHorizontal: spacing.xl
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
    borderColor: colors.border,
    borderWidth: 1.5
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: "900",
    lineHeight: 26,
    textAlign: "center"
  },
  emptyCopy: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
    textAlign: "center"
  },
  settingsPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.md,
    marginTop: spacing.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  settingsHeader: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: spacing.xs,
    marginBottom: spacing.xs
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md
  },
  settingTextGroup: {
    flex: 1,
    gap: 2
  },
  settingTitle: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: "700"
  },
  settingDescription: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "500"
  },
  switchButton: {
    width: 44,
    height: 24,
    borderRadius: radii.pill,
    padding: 2,
    justifyContent: "center"
  },
  switchButtonActive: {
    backgroundColor: colors.success
  },
  switchButtonInactive: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1.5
  },
  switchKnob: {
    width: 18,
    height: 18,
    borderRadius: 9
  },
  switchKnobActive: {
    backgroundColor: colors.priorityText,
    alignSelf: "flex-end"
  },
  switchKnobInactive: {
    backgroundColor: colors.textMuted,
    alignSelf: "flex-start"
  },
  segmentedRow: {
    flexDirection: "row",
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.sm,
    padding: 2,
    gap: 2,
    width: 150
  },
  segmentedTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 26,
    borderRadius: 4
  },
  segmentedTabActive: {
    backgroundColor: colors.primary
  },
  segmentedTabText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: "700"
  },
  segmentedTabTextActive: {
    color: colors.priorityText
  }
});

