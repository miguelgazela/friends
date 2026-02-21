import type { AIMessage } from "./provider";

// Types for the data we pass to prompts
interface FriendContext {
  firstName: string;
  lastName?: string;
  nickname?: string;
  birthday?: string;
  location?: string;
  company?: string;
  jobTitle?: string;
  howWeMet?: string;
  familyDetails?: string;
  interests?: string[];
  foodPreferences?: string;
}

interface InteractionContext {
  type: string;
  date: string;
  notes?: string;
  mood?: string;
  promises?: { text: string; fulfilled: boolean }[];
}

interface ThreadContext {
  title: string;
  status: string;
  description?: string;
}

export function buildBriefingPrompt(
  friend: FriendContext,
  interactions: InteractionContext[],
  threads: ThreadContext[]
): AIMessage[] {
  const friendInfo = [
    `Name: ${friend.firstName} ${friend.lastName || ""}`.trim(),
    friend.nickname ? `Nickname: ${friend.nickname}` : null,
    friend.birthday ? `Birthday: ${friend.birthday}` : null,
    friend.location ? `Location: ${friend.location}` : null,
    friend.company ? `Works at: ${friend.company}` : null,
    friend.jobTitle ? `Role: ${friend.jobTitle}` : null,
    friend.howWeMet ? `How we met: ${friend.howWeMet}` : null,
    friend.familyDetails ? `Family: ${friend.familyDetails}` : null,
    friend.interests?.length
      ? `Interests: ${friend.interests.join(", ")}`
      : null,
    friend.foodPreferences
      ? `Food preferences: ${friend.foodPreferences}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const interactionLog = interactions
    .map((i) => {
      const parts = [`[${i.date}] ${i.type}`];
      if (i.mood) parts.push(`(mood: ${i.mood})`);
      if (i.notes) parts.push(`- ${i.notes}`);
      if (i.promises?.length) {
        parts.push(
          `Promises: ${i.promises.map((p) => `${p.text} (${p.fulfilled ? "done" : "pending"})`).join(", ")}`
        );
      }
      return parts.join(" ");
    })
    .join("\n");

  const threadLog = threads
    .map(
      (t) =>
        `- [${t.status}] ${t.title}${t.description ? `: ${t.description}` : ""}`
    )
    .join("\n");

  return [
    {
      role: "system",
      content: `You are a personal friendship assistant. Generate a warm, helpful briefing to prepare someone for catching up with their friend. Include:
1. Key things to remember (from recent interactions)
2. Open topics to follow up on
3. Pending promises (things you said you'd do, or they said they'd do)
4. Suggested conversation starters based on their interests and recent events
5. Any upcoming dates to acknowledge (birthday, etc.)

Keep the tone warm and personal, like a thoughtful friend whispering helpful reminders. Use bullet points for readability. Be concise but thorough.`,
    },
    {
      role: "user",
      content: `Here's what I know about my friend:\n\n${friendInfo}\n\nRecent interactions:\n${interactionLog || "No interactions logged yet."}\n\nOngoing threads/topics:\n${threadLog || "No active threads."}\n\nPlease generate a briefing to help me prepare for catching up with ${friend.firstName}.`,
    },
  ];
}

export function buildNoteParsingPrompt(notes: string): AIMessage[] {
  return [
    {
      role: "system",
      content: `You are a helpful assistant that extracts structured information from casual notes about a friend interaction. Extract:
1. topics: key topics discussed (array of short phrases)
2. promises: any commitments made by either party (array of strings)
3. threads: any ongoing situations or storylines worth tracking (array of { title, description })

Return ONLY valid JSON in this format:
{"topics": [], "promises": [], "threads": []}

If nothing is found for a category, return an empty array.`,
    },
    {
      role: "user",
      content: notes,
    },
  ];
}

export function buildGiftSuggestionPrompt(
  friend: FriendContext,
  occasion?: string
): AIMessage[] {
  const friendInfo = [
    `Name: ${friend.firstName}`,
    friend.interests?.length
      ? `Interests: ${friend.interests.join(", ")}`
      : null,
    friend.foodPreferences
      ? `Food preferences: ${friend.foodPreferences}`
      : null,
    friend.jobTitle ? `Role: ${friend.jobTitle}` : null,
    occasion ? `Occasion: ${occasion}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    {
      role: "system",
      content: `You are a thoughtful gift suggestion assistant. Suggest 5 gift ideas that would be meaningful for this person. For each suggestion, include:
- title: a specific gift idea
- reason: why this would be meaningful for them
- priceRange: "budget" (under $25), "moderate" ($25-75), or "splurge" ($75+)

Return ONLY valid JSON as an array: [{"title": "", "reason": "", "priceRange": ""}]`,
    },
    {
      role: "user",
      content: friendInfo,
    },
  ];
}
