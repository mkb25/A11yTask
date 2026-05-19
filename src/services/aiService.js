const HIGH_PRIORITY_WORDS = ["urgent", "asap", "deadline", "critical", "important", "today"];
const MEDIUM_PRIORITY_WORDS = ["meeting", "call", "review", "email", "submit", "schedule"];
const LOW_PRIORITY_WORDS = ["buy", "shop", "read", "organize", "clean", "someday"];

const CATEGORY_RULES = [
  { category: "Work", words: ["meeting", "call", "email", "deadline", "client", "review", "submit"] },
  { category: "Errands", words: ["buy", "shop", "pickup", "grocery", "pharmacy", "bank"] },
  { category: "Health", words: ["doctor", "medicine", "workout", "walk", "appointment", "therapy"] },
  { category: "Home", words: ["clean", "laundry", "repair", "cook", "organize", "rent"] },
  { category: "Learning", words: ["read", "study", "course", "practice", "research"] }
];

const randomChoice = (items) => items[Math.floor(Math.random() * items.length)];

const includesAny = (text, words) => words.some((word) => text.includes(word));

export async function analyzeTask(text) {
  const normalizedText = text.toLowerCase();

  await new Promise((resolve) => setTimeout(resolve, 1000));

  const priority = includesAny(normalizedText, HIGH_PRIORITY_WORDS)
    ? "High"
    : includesAny(normalizedText, MEDIUM_PRIORITY_WORDS)
      ? "Medium"
      : includesAny(normalizedText, LOW_PRIORITY_WORDS)
        ? "Low"
        : randomChoice(["High", "Medium", "Low"]);

  const matchedCategory = CATEGORY_RULES.find((rule) => includesAny(normalizedText, rule.words));

  const estimatedTime =
    priority === "High"
      ? randomChoice(["15 minutes", "30 minutes", "1 hour"])
      : priority === "Medium"
        ? randomChoice(["30 minutes", "45 minutes", "1 hour"])
        : randomChoice(["10 minutes", "20 minutes", "30 minutes"]);

  return {
    priority,
    category: matchedCategory?.category ?? randomChoice(["Personal", "Work", "Errands"]),
    estimatedTime
  };
}
