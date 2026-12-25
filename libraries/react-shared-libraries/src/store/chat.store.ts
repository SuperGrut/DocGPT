import { create } from "zustand";
import {
  FILE_STATUS,
  STAGES,
} from "@docgpt/react/helpers/files/file.status.config";
import type { FileStatusDto } from "@docgpt/react/helpers/files/file.status";
import type { ChatFile, ChatSummary } from "@docgpt/react/helpers/chat/types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const ready = (id: string): FileStatusDto => ({
  id,
  status: FILE_STATUS.ready,
});

let counter = 0;
const nextId = (prefix: string) => `${prefix}-${++counter}-${Date.now()}`;

// All content below is mock data for testing the UI.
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
  /** A new chat for a file that is about to be uploaded. */
  createChatForUpload: (input: { name: string; ext: string }) => {
    chatId: string;
    fileId: string;
  };
  /** A new chat for a file that is already uploaded. Returns null if the file is unknown. */
  createChatForFile: (fileId: string) => string | null;
  setFileStatus: (fileId: string, status: FileStatusDto) => void;
  /** The upload finished: start the (fake) processing pipeline. */
  markUploaded: (fileId: string) => void;
}

export const useMockChatStore = create<MockChatState>()((set, get) => ({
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

  createChatForUpload: ({ name, ext }) => {
    const chatId = nextId("chat");
    const fileId = nextId("file");
    const chat: ChatSummary = {
      id: chatId,
      title: "New chat",
      titleSource: "pending",
      updatedAt: new Date().toISOString(),
      files: [{ id: fileId, name, ext, status: null }],
    };
    set((s) => ({ chats: [chat, ...s.chats] }));
    return { chatId, fileId };
  },

  createChatForFile: (fileId) => {
    let file: ChatFile | undefined;
    for (const chat of get().chats) {
      file = chat.files.find((f) => f.id === fileId);
      if (file) break;
    }
    if (!file) return null;
    const chatId = nextId("chat");
    const chat: ChatSummary = {
      id: chatId,
      title: "New chat",
      titleSource: "pending",
      updatedAt: new Date().toISOString(),
      files: [file],
    };
    set((s) => ({ chats: [chat, ...s.chats] }));
    return chatId;
  },

  setFileStatus: (fileId, status) =>
    set((s) => ({
      chats: s.chats.map((c) => ({
        ...c,
        files: c.files.map((f) => (f.id === fileId ? { ...f, status } : f)),
      })),
    })),

  markUploaded: (fileId) => runMockPipeline(fileId),
}));

/* ---------- Fake processing, so every state of the file status can be seen ---------- */

const STEPS_PER_STAGE = 10;
const STEP_MS = 300;

/** Walks through the stages from your STAGES config: queued, each stage from 0 to 100%, then ready. */
function runMockPipeline(fileId: string) {
  const setStatus = useMockChatStore.getState().setFileStatus;
  setStatus(fileId, { id: fileId, status: FILE_STATUS.pending });

  let stageIndex = 0;
  let step = 0;
  let stageStartedAt = new Date().toISOString();

  const timer = window.setInterval(() => {
    const stage = STAGES[stageIndex];
    if (!stage) {
      window.clearInterval(timer);
      setStatus(fileId, { id: fileId, status: FILE_STATUS.ready });
      return;
    }
    step += 1;
    setStatus(fileId, {
      id: fileId,
      status: FILE_STATUS.processing,
      processing: {
        stage: stage.id,
        percent: Math.round((step / STEPS_PER_STAGE) * 100),
        done: Math.round((step / STEPS_PER_STAGE) * 120),
        total: 120,
        stageStartedAt,
        lastProgressAt: new Date().toISOString(),
      },
    });
    if (step >= STEPS_PER_STAGE) {
      stageIndex += 1;
      step = 0;
      stageStartedAt = new Date().toISOString();
    }
  }, STEP_MS);
}
