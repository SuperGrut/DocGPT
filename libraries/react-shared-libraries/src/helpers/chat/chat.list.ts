import type { ChatSummary } from "@docgpt/react/helpers/chat/types";

export interface ChatGroup {
  id: string;
  label: string;
  chats: ChatSummary[];
}

interface GroupDefinition {
  id: string;
  label: string;
  test: (chat: ChatSummary, ctx: { startOfToday: number }) => boolean;
}

const DAY = 86_400_000;
const time = (chat: ChatSummary) => Date.parse(chat.updatedAt);

// The first matching definition wins, so the order matters.
// To group by project later, add a definition here.
const GROUPS: GroupDefinition[] = [
  { id: "pinned", label: "Pinned", test: (c) => !!c.pinned },
  {
    id: "today",
    label: "Today",
    test: (c, { startOfToday }) => time(c) >= startOfToday,
  },
  {
    id: "yesterday",
    label: "Yesterday",
    test: (c, { startOfToday }) => time(c) >= startOfToday - DAY,
  },
  {
    id: "week",
    label: "Previous 7 days",
    test: (c, { startOfToday }) => time(c) >= startOfToday - 7 * DAY,
  },
  {
    id: "month",
    label: "Previous 30 days",
    test: (c, { startOfToday }) => time(c) >= startOfToday - 30 * DAY,
  },
  { id: "older", label: "Older", test: () => true },
];

export function groupChats(
  chats: ChatSummary[],
  now: number = Date.now(),
): ChatGroup[] {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const ctx = { startOfToday: start.getTime() };

  const groups: ChatGroup[] = GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    chats: [],
  }));
  const sorted = [...chats].sort((a, b) => time(b) - time(a));
  for (const chat of sorted) {
    groups[GROUPS.findIndex((g) => g.test(chat, ctx))].chats.push(chat);
  }
  return groups.filter((g) => g.chats.length > 0);
}

/** Matches the title or any file name, ignoring case. */
export function filterChats(
  chats: ChatSummary[],
  query: string,
): ChatSummary[] {
  const q = query.trim().toLowerCase();
  if (!q) return chats;
  return chats.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.files.some((f) => f.name.toLowerCase().includes(q)),
  );
}
