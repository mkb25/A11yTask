import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, StyleSheet, Text, TextInput, View } from "react-native";
import * as Speech from "expo-speech";
import { Ionicons } from "@expo/vector-icons";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent
} from "expo-speech-recognition";
import AccessibleButton from "./AccessibleButton";
import { radii, spacing, typography } from "../theme/tokens";
import { useAppTheme } from "../theme/useAppTheme";

export default function VoiceInputBar({ onSubmitTask, isSubmitting }) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [draft, setDraft] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let animation;
    if (isListening) {
      pulseAnim.setValue(1);
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.4,
            duration: 1000,
            useNativeDriver: true
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true
          })
        ])
      );
      animation.start();
    } else {
      pulseAnim.setValue(1);
    }

    return () => {
      if (animation) {
        animation.stop();
      }
    };
  }, [isListening, pulseAnim]);

  useSpeechRecognitionEvent("start", () => {
    setIsListening(true);
  });

  useSpeechRecognitionEvent("end", () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent("result", (event) => {
    const spokenText = event.results?.[0]?.transcript ?? "";
    if (spokenText) {
      setDraft(spokenText);
    }
  });

  useSpeechRecognitionEvent("error", () => {
    setIsListening(false);
    Speech.speak("I could not hear a task. Please try again or type it.");
  });

  useEffect(() => {
    return () => {
      ExpoSpeechRecognitionModule.abort();
    };
  }, []);

  const trimmedDraft = useMemo(() => draft.trim(), [draft]);

  const toggleListening = async () => {
    try {
      if (isListening) {
        ExpoSpeechRecognitionModule.stop();
        setIsListening(false);
        Speech.speak("Voice input stopped.");
        return;
      }

      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        Speech.speak("Microphone and speech recognition permissions are needed for voice input.");
        return;
      }

      Speech.speak("Listening for your task.");
      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
        addsPunctuation: true
      });
    } catch (error) {
      setIsListening(false);
      Speech.speak("Voice input could not start. Please type your task.");
    }
  };

  const submitDraft = async () => {
    if (!trimmedDraft) {
      Speech.speak("Please enter a task first.");
      return;
    }

    await onSubmitTask(trimmedDraft);
    setDraft("");
  };

  return (
    <View style={styles.container}>
      <Text allowFontScaling={true} maxFontSizeMultiplier={2} style={styles.label}>
        Add a task with AI
      </Text>
      <View style={styles.inputRow}>
        <TextInput
          accessible={true}
          accessibilityRole="search"
          accessibilityLabel="New task text"
          accessibilityHint="Type a task, then activate Add task to analyze and save it."
          allowFontScaling={true}
          maxFontSizeMultiplier={2}
          editable={!isSubmitting}
          multiline={true}
          onChangeText={setDraft}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Type or dictate a task..."
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
          style={[
            styles.input,
            isFocused && styles.inputFocused
          ]}
          value={draft}
        />

        <View style={styles.micWrapper}>
          {isListening && (
            <Animated.View
              style={[
                styles.pulseRing,
                {
                  transform: [{ scale: pulseAnim }],
                  opacity: pulseAnim.interpolate({
                    inputRange: [1, 1.4],
                    outputRange: [0.6, 0]
                  })
                }
              ]}
            />
          )}
          <AccessibleButton
            accessibilityLabel={isListening ? "Stop voice input" : "Start voice input"}
            accessibilityHint="Activates speech recognition and places recognized speech into the task field."
            onPress={toggleListening}
            disabled={isSubmitting}
            variant={isListening ? "danger" : "secondary"}
            style={styles.micButton}
            icon={
              <Ionicons
                name={isListening ? "stop" : "mic"}
                size={22}
                color={isListening ? colors.priorityText : colors.primary}
              />
            }
          />
        </View>
      </View>

      <AccessibleButton
        label="Analyze & Add Task"
        accessibilityLabel="Add task"
        accessibilityHint="Analyzes the task with AI, then saves it to your prioritized task list."
        onPress={submitDraft}
        disabled={!trimmedDraft || isSubmitting}
        loading={isSubmitting}
        style={styles.addButton}
        icon={
          <Ionicons
            name="sparkles"
            size={18}
            color={!trimmedDraft || isSubmitting ? colors.textMuted : colors.priorityText}
          />
        }
      />
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1.5,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 10
  },
  label: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "800",
    lineHeight: 24
  },
  inputRow: {
    alignItems: "stretch",
    flexDirection: "row",
    gap: spacing.md
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1.5,
    color: colors.text,
    flex: 1,
    fontSize: typography.body,
    lineHeight: 24,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textAlignVertical: "top"
  },
  inputFocused: {
    borderColor: colors.borderActive,
    backgroundColor: colors.surfaceActive
  },
  micWrapper: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center"
  },
  micButton: {
    height: 56,
    width: 56,
    borderRadius: radii.md,
    paddingHorizontal: 0,
    paddingVertical: 0
  },
  pulseRing: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.danger,
    zIndex: 0
  },
  addButton: {
    borderRadius: radii.md
  }
});

