import type { CurrentUser } from "@docgpt/react/helpers/chat/types";

const MOCK_USER: CurrentUser = {
  name: "Demo User",
  email: "demo@example.com",
  avatarUrl: null,
  plan: { name: "Pro" },
};

/** Mock for now. Later this becomes an SWR hook with the same return shape. */
export function useCurrentUser() {
  return { user: MOCK_USER, isLoading: false };
}
