import AsyncStorage from "@react-native-async-storage/async-storage";

const { create } = require("zustand");
const { createJSONStorage, persist } = require("zustand/middleware");

const priorityRank = {
  High: 0,
  Medium: 1,
  Low: 2
};

const sortTasks = (tasks) =>
  [...tasks].sort((a, b) => {
    const priorityDifference = priorityRank[a.priority] - priorityRank[b.priority];

    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

const createTask = (text, analysis) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  text: text.trim(),
  completed: false,
  priority: analysis.priority,
  category: analysis.category,
  estimatedTime: analysis.estimatedTime,
  createdAt: new Date().toISOString()
});

export const useTaskStore = create(
  persist(
    (set, get) => ({
      tasks: [],
      voiceFeedbackEnabled: true,
      speechRate: 1.0,
      speechPitch: 1.0,
      themeMode: "system",
      setVoiceFeedbackEnabled: (enabled) => set({ voiceFeedbackEnabled: enabled }),
      setSpeechRate: (rate) => set({ speechRate: rate }),
      setSpeechPitch: (pitch) => set({ speechPitch: pitch }),
      setThemeMode: (mode) => set({ themeMode: mode }),
      addTask: (text, analysis) => {
        const nextTask = createTask(text, analysis);
        set({ tasks: sortTasks([nextTask, ...get().tasks]) });
        return nextTask;
      },
      toggleTask: (taskId) => {
        set({
          tasks: sortTasks(
            get().tasks.map((task) =>
              task.id === taskId ? { ...task, completed: !task.completed } : task
            )
          )
        });
      },
      deleteTask: (taskId) => {
        set({ tasks: get().tasks.filter((task) => task.id !== taskId) });
      },
      clearCompleted: () => {
        set({ tasks: get().tasks.filter((task) => !task.completed) });
      }
    }),
    {
      name: "a11ytask-ai-task-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ 
        tasks: state.tasks,
        voiceFeedbackEnabled: state.voiceFeedbackEnabled,
        speechRate: state.speechRate,
        speechPitch: state.speechPitch,
        themeMode: state.themeMode
      })
    }
  )
);

export const selectSortedTasks = (state) => sortTasks(state.tasks);
