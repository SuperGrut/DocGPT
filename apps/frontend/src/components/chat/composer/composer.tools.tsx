import type { ReactNode } from 'react';
import type { Editor } from '@tiptap/react';
import { BoldIcon, ItalicIcon, UnderlineIcon } from '@docgpt/react/form/icons';

export interface ComposerTool {
    id: string;
    label: string;
    icon: ReactNode;
    /** Shown in the tooltip only. The editor binds the real keys. "Mod" = Ctrl or ⌘. */
    shortcut?: string;
    isActive: (editor: Editor) => boolean;
    isEnabled?: (editor: Editor) => boolean;
    run: (editor: Editor) => void;
}

/** To add a tool (lists, code, link), add one entry here and enable its extension in composer.tsx. */
export const COMPOSER_TOOLS: ComposerTool[] = [
    {
        id: 'bold',
        label: 'Bold',
        icon: <BoldIcon />,
        shortcut: 'Mod+B',
        isActive: (editor) => editor.isActive('bold'),
        run: (editor) => editor.chain().focus().toggleBold().run(),
    },
    {
        id: 'italic',
        label: 'Italic',
        icon: <ItalicIcon />,
        shortcut: 'Mod+I',
        isActive: (editor) => editor.isActive('italic'),
        run: (editor) => editor.chain().focus().toggleItalic().run(),
    },
    {
        id: 'underline',
        label: 'Underline',
        icon: <UnderlineIcon />,
        shortcut: 'Mod+U',
        isActive: (editor) => editor.isActive('underline'),
        run: (editor) => editor.chain().focus().toggleUnderline().run(),
    },
];