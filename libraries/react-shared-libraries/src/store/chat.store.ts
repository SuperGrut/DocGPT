import { create } from "zustand";
import { FILE_STATUS } from "@docgpt/react/helpers/files/file.status.config";
import type { FileStatusDto } from "@docgpt/react/helpers/files/file.status";
import type { ChatSummary } from "@docgpt/react/helpers/chat/types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const ready = (id: string): FileStatusDto => ({
  id,
  status: FILE_STATUS.ready,
});

const SEED: ChatSummary[] = [
  {
    id: "c1",
    title: "Employee handbook questions",
    titleSource: "auto",
    updatedAt: ago(2 * HOUR),
    pinned: true,
    files: [
      {
        id: "f1",
        name: "employee-handbook.pdf",
        ext: "pdf",
        status: ready("f1"),
      },
    ],
  },
  {
    id: "c2",
    title: "New chat",
    titleSource: "pending",
    updatedAt: ago(10 * MINUTE),
    files: [
      {
        id: "f2",
        name: "board-deck.pptx",
        ext: "pptx",
        status: {
          id: "f2",
          status: FILE_STATUS.processing,
          processing: {
            stage: "EMBEDDING",
            percent: 72,
            done: 180,
            total: 250,
            stageStartedAt: ago(40_000),
            lastProgressAt: ago(10_000),
          },
        },
      },
    ],
  },
  {
    id: "c3",
    title: "Q3 revenue summary",
    titleSource: "auto",
    updatedAt: ago(5 * HOUR),
    files: [
      { id: "f3", name: "report-q3.pdf", ext: "pdf", status: ready("f3") },
    ],
  },
  {
    id: "c4",
    title: "Lease agreement review",
    titleSource: "auto",
    updatedAt: ago(DAY + 3 * HOUR),
    files: [
      {
        id: "f4",
        name: "lease-agreement.docx",
        ext: "docx",
        status: ready("f4"),
      },
    ],
  },
  {
    id: "c5",
    title: "Sales by region",
    titleSource: "user",
    updatedAt: ago(3 * DAY),
    files: [
      { id: "f5", name: "sales-2026.xlsx", ext: "xlsx", status: ready("f5") },
    ],
  },
  {
    id: "c6",
    title: "Scanned invoice",
    titleSource: "pending",
    updatedAt: ago(4 * DAY),
    files: [
      {
        id: "f6",
        name: "invoice-scan.pdf",
        ext: "pdf",
        status: {
          id: "f6",
          status: FILE_STATUS.failed,
          error: { code: "NO_TEXT_FOUND" },
        },
      },
    ],
  },
  {
    id: "c7",
    title: "Meeting notes, March",
    titleSource: "auto",
    updatedAt: ago(12 * DAY),
    files: [
      { id: "f7", name: "notes-march.txt", ext: "txt", status: ready("f7") },
    ],
  },
  {
    id: "c8",
    title: "Onboarding checklist",
    titleSource: "auto",
    updatedAt: ago(40 * DAY),
    files: [
      { id: "f8", name: "onboarding.docx", ext: "docx", status: ready("f8") },
    ],
  },
];

interface MockChatState {
  chats: ChatSummary[];
  rename: (id: string, title: string) => void;
  remove: (id: string) => void;
  restore: (chat: ChatSummary) => void;
}

export const useMockChatStore = create<MockChatState>()((set) => ({
  chats: SEED,
  rename: (id, title) =>
    set((s) => ({
      chats: s.chats.map((c) =>
        c.id === id ? { ...c, title, titleSource: "user" as const } : c,
      ),
    })),
  remove: (id) => set((s) => ({ chats: s.chats.filter((c) => c.id !== id) })),
  restore: (chat) =>
    set((s) =>
      s.chats.some((c) => c.id === chat.id) ? s : { chats: [...s.chats, chat] },
    ),
}));
