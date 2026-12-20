import { create } from "zustand";
import type { JSONContent } from "@tiptap/react";
import type {
  ChatMessage,
  Citation,
} from "@docgpt/react/helpers/chat/message.types";

const MINUTE = 60_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

let counter = 0;
const nextId = () => `m${++counter}-${Date.now()}`;

/** A stable empty list, so selectors don't return a new array every time. */
export const NO_MESSAGES: ChatMessage[] = [];

// All content below is mock data for testing the UI.
const HANDBOOK_CITATIONS: Citation[] = [
  {
    id: "cit-1",
    index: 1,
    fileId: "f1",
    snippet:
      "Employees may work remotely up to three days per week with manager approval. Core hours are 10:00 to 15:00 local time.",
    locator: { type: "page", page: 12 },
  },
  {
    id: "cit-2",
    index: 2,
    fileId: "f1",
    snippet:
      "A signed remote-work agreement is required before the first remote day. Working from another country requires HR sign-off.",
    locator: { type: "page", page: 14 },
  },
];

const SEED: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: "seed-1",
      role: "user",
      content: "What is the policy on **remote work**?",
      contentJson: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "What is the policy on " },
              { type: "text", text: "remote work", marks: [{ type: "bold" }] },
              { type: "text", text: "?" },
            ],
          },
        ],
      },
      status: "complete",
      createdAt: ago(12 * MINUTE),
    },
    {
      id: "seed-2",
      role: "assistant",
      content: `Employees can work remotely up to **three days per week**, with manager approval [1]. Core hours are 10:00 to 15:00 in the employee's local time zone [1].

A few conditions apply:

- A written remote-work agreement is required before the first remote day [2]
- Equipment is provided for the main workspace only
- Working from another country needs HR sign-off [2]

| Situation | Approval |
|---|---|
| Up to 3 days per week | Manager |
| More than 3 days | Manager and HR |`,
      status: "complete",
      createdAt: ago(11 * MINUTE),
      citations: HANDBOOK_CITATIONS,
    },
    {
      id: "seed-3",
      role: "user",
      content: "Can I work from another country?",
      status: "complete",
      createdAt: ago(5 * MINUTE),
    },
    {
      id: "seed-4",
      role: "assistant",
      content:
        "Only with HR sign-off [2]. Ask your manager to start the request before you book travel.",
      status: "complete",
      createdAt: ago(4 * MINUTE),
      citations: HANDBOOK_CITATIONS,
    },
  ],
};

const MOCK_REPLY = `This is a mock answer. When the data layer is connected, replies will stream in from your backend.

To test the formatting:

- **Bold**, *italic* and \`code\`
- A citation marker like this one [1]

| Column | Value |
|---|---|
| Example | 42 |

That's everything.`;

const timers = new Map<string, number>();

function patchMessage(
  byChat: Record<string, ChatMessage[]>,
  chatId: string,
  id: string,
  patch: Partial<ChatMessage>,
) {
  return {
    ...byChat,
    [chatId]: (byChat[chatId] ?? NO_MESSAGES).map((m) =>
      m.id === id ? { ...m, ...patch } : m,
    ),
  };
}

interface SendInput {
  chatId: string;
  fileId: string;
  text: string;
  json: JSONContent;
}

interface MockMessageState {
  byChat: Record<string, ChatMessage[]>;
  send: (input: SendInput) => void;
  stop: (chatId: string) => void;
}

export const useMockMessageStore = create<MockMessageState>()((set, get) => ({
  byChat: SEED,

  send: ({ chatId, fileId, text, json }) => {
    const existing = get().byChat[chatId] ?? NO_MESSAGES;
    if (existing[existing.length - 1]?.status === "streaming") return;

    const now = new Date().toISOString();
    const assistantId = nextId();
    const userMessage: ChatMessage = {
      id: nextId(),
      role: "user",
      content: text,
      contentJson: json,
      status: "complete",
      createdAt: now,
    };
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      status: "streaming",
      createdAt: now,
    };
    set((s) => ({
      byChat: {
        ...s.byChat,
        [chatId]: [
          ...(s.byChat[chatId] ?? NO_MESSAGES),
          userMessage,
          assistantMessage,
        ],
      },
    }));

    // Pretend to stream: reveal a few words every tick.
    const tokens = MOCK_REPLY.split(/(\s+)/);
    let shown = 0;
    const timer = window.setInterval(() => {
      shown += 3;
      const done = shown >= tokens.length;
      set((s) => ({
        byChat: patchMessage(s.byChat, chatId, assistantId, {
          content: tokens.slice(0, shown).join(""),
          ...(done
            ? {
                status: "complete" as const,
                citations: [
                  {
                    id: nextId(),
                    index: 1,
                    fileId,
                    snippet: "Mock source passage from your file.",
                    locator: { type: "page" as const, page: 1 },
                  },
                ],
              }
            : {}),
        }),
      }));
      if (done) {
        window.clearInterval(timer);
        timers.delete(chatId);
      }
    }, 35);
    timers.set(chatId, timer);
  },

  stop: (chatId) => {
    const timer = timers.get(chatId);
    if (timer !== undefined) {
      window.clearInterval(timer);
      timers.delete(chatId);
    }
    set((s) => ({
      byChat: {
        ...s.byChat,
        [chatId]: (s.byChat[chatId] ?? NO_MESSAGES).map((m) =>
          m.status === "streaming" ? { ...m, status: "stopped" as const } : m,
        ),
      },
    }));
  },
}));
