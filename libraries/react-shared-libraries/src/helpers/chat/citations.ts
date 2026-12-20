import type { Locator } from "@docgpt/react/helpers/chat/message.types";

/** Short label for a citation: "p. 12", "Sheet1!B2:D9" or "Lines 40–52". */
export function formatLocator(locator: Locator): string {
  switch (locator.type) {
    case "page":
      return `p. ${locator.page}`;
    case "cells":
      return `${locator.sheet}!${locator.range}`;
    case "lines":
      return `Lines ${locator.from}–${locator.to}`;
  }
}
