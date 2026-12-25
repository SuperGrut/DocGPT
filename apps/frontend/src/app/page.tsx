import type { Metadata } from 'next';
import { LandingPage } from '@docgpt/frontend/components/landing/landing.page';

export const metadata: Metadata = {
    title: 'DocGPT: the agentic file assistant',
    description:
        'Chat across all your documents, hand bigger jobs to AI agents, and connect your files to Claude, ChatGPT and Cursor with MCP. Supports 20 file types.',
    openGraph: {
        title: 'DocGPT: the agentic file assistant',
        description: 'Ask your files anything. Let agents do the rest.',
        type: 'website',
    },
};

export default function HomePage() {
    return <LandingPage />;
}