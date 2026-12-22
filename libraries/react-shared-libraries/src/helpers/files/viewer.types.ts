import type { ChatFile } from "@docgpt/react/helpers/chat/types";
import type { Locator } from "@docgpt/react/helpers/chat/message.types";

/** Every viewer receives the same props, so the panel can render any of them. */
export interface ViewerProps {
  file: ChatFile;
  /** Address of the file to show (for Word and PowerPoint, of its PDF conversion). */
  url: string;
  /** Where to scroll to, set when a citation is clicked. */
  locator: Locator | null;
  /** The cited passage, used to highlight text. */
  snippet: string | null;
  /** Changes on every citation click, so clicking the same citation again scrolls again. */
  locatorNonce: number;
}
