import { ChatPanel } from '@docgpt/frontend/components/chat/chat.panel';

export default async function ChatPage({ params }: { params: Promise<{ chatId: string }> }) {
    const { chatId } = await params;
    // The key resets the composer and scroll position when you switch chats.
    return <ChatPanel key={chatId} chatId={chatId} />;
}