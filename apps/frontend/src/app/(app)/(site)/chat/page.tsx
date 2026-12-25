import type { Metadata } from 'next';
import { NewChat } from '@docgpt/frontend/components/chat/new.chat';

export const metadata: Metadata = { title: 'New chat | DocGPT' };

export default function NewChatPage() {
    return <NewChat />;
}