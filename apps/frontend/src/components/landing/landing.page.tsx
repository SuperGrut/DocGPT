import type { ReactNode } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { Logo } from '@docgpt/frontend/components/layout/logo';
import { formatMoney, getPlanPrice } from '@docgpt/react/billing/billing';
import {
    PLANS,
    TRIAL_DAYS,
    YEARLY_DISCOUNT_PERCENT,
} from '@docgpt/react/billing/billing.config';
import { Badge } from '@docgpt/react/form/badge';
import { LinkButton } from '@docgpt/react/form/button.1';
import { CheckIcon, ChevronDownIcon, PencilIcon, SearchIcon } from '@docgpt/react/form/icons';

/* ------------------------------------------------------------------------------------------
   Content. Everything you will want to edit lives in these constants, above the page.
   ------------------------------------------------------------------------------------------ */

const SIGN_UP_HREF = '/auth';
const LOG_IN_HREF = '/auth/login';

const NAV = [
    { label: 'Features', href: '#features' },
    { label: 'File types', href: '#file-types' },
    { label: 'Who it’s for', href: '#who' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
] as const;

// Class strings for the large call-to-action buttons. Smaller ones use <LinkButton>.
const CTA_PRIMARY =
    'inline-flex h-11 items-center justify-center rounded-md bg-brand px-5 text-chat font-medium text-brand-fg transition-colors hover:bg-brand-hover';
const CTA_SECONDARY =
    'inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface px-5 text-chat font-medium text-fg transition-colors hover:bg-hover';

const WRAP = 'mx-auto w-full max-w-[1120px] px-6';
const SECTION = 'scroll-mt-16 py-20 md:py-28';
const H2 = 'text-3xl font-medium leading-tight tracking-tight text-fg md:text-[40px]';
const LEAD = 'max-w-[560px] text-chat leading-relaxed text-fg-3';

type Tone = 'danger' | 'brand' | 'success' | 'warning' | 'highlight' | 'neutral';

const TONE_TEXT: Record<Tone, string> = {
    danger: 'text-danger',
    brand: 'text-brand',
    success: 'text-success',
    warning: 'text-warning',
    highlight: 'text-highlight',
    neutral: 'text-fg-3',
};

// Small badge backgrounds for the product mockups.
const TONE_BADGE: Record<Tone, string> = {
    danger: 'bg-danger/20',
    brand: 'bg-brand/25',
    success: 'bg-success/20',
    warning: 'bg-warning/25',
    highlight: 'bg-highlight/30',
    neutral: 'bg-active',
};

/**
 * The 20 file types shown on the page. `live` = works in the product today.
 * With SHOW_SOON_LABELS on, types that aren't live yet carry a small "Soon" label, so the page
 * doesn't promise something that isn't there. Turn the labels off once they all work.
 */
const SHOW_SOON_LABELS = true;

const FILE_TYPES: ReadonlyArray<{ ext: string; name: string; tone: Tone; live: boolean }> = [
    { ext: 'pdf', name: 'PDF', tone: 'danger', live: true },
    { ext: 'docx', name: 'Word', tone: 'brand', live: true },
    { ext: 'doc', name: 'Word (older)', tone: 'brand', live: true },
    { ext: 'xlsx', name: 'Excel', tone: 'success', live: true },
    { ext: 'xls', name: 'Excel (older)', tone: 'success', live: false },
    { ext: 'pptx', name: 'PowerPoint', tone: 'warning', live: true },
    { ext: 'ppt', name: 'PowerPoint (older)', tone: 'warning', live: true },
    { ext: 'txt', name: 'Plain text', tone: 'neutral', live: true },
    { ext: 'csv', name: 'CSV', tone: 'success', live: false },
    { ext: 'md', name: 'Markdown', tone: 'neutral', live: false },
    { ext: 'rtf', name: 'Rich text', tone: 'neutral', live: false },
    { ext: 'odt', name: 'OpenDocument text', tone: 'brand', live: false },
    { ext: 'ods', name: 'OpenDocument sheet', tone: 'success', live: false },
    { ext: 'odp', name: 'OpenDocument slides', tone: 'warning', live: false },
    { ext: 'epub', name: 'E-book', tone: 'highlight', live: false },
    { ext: 'html', name: 'Web page', tone: 'neutral', live: false },
    { ext: 'json', name: 'JSON', tone: 'neutral', live: false },
    { ext: 'xml', name: 'XML', tone: 'neutral', live: false },
    { ext: 'srt', name: 'Subtitles', tone: 'neutral', live: false },
    { ext: 'tex', name: 'LaTeX', tone: 'neutral', live: false },
];

const BookIcon = (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M3 5.5C5 4.5 8 4.5 12 6.5c4-2 7-2 9-1V19c-2-1-5-1-9 1-4-2-7-2-9-1z" />
        <path d="M12 6.5V20" />
    </svg>
);

const AUDIENCES = [
    {
        id: 'creators',
        title: 'Content creators',
        icon: <PencilIcon size={18} />,
        lead: 'Turn long recordings and research into posts, scripts and outlines.',
        points: [
            'Pull quotes out of interview transcripts, with where they came from',
            'Draft a thread or newsletter from your own notes',
            'Keep briefs, scripts and sponsor decks in one searchable place',
        ],
    },
    {
        id: 'researchers',
        title: 'Researchers',
        icon: <SearchIcon size={18} />,
        lead: 'Read faster across dozens of papers, and always know where a claim came from.',
        points: [
            'Compare methods and results across papers',
            'Extract numbers, dates and definitions with the page they’re on',
            'Ask across a whole reading list at once',
        ],
    },
    {
        id: 'students',
        title: 'Students',
        icon: BookIcon,
        lead: 'Study from your own slides, notes and textbooks.',
        points: [
            'Summarize a chapter or a lecture deck',
            'Make practice questions from your notes',
            'Find the exact page that answers a question',
        ],
    },
] as const;

const STEPS = [
    {
        title: 'Upload a file',
        text: 'Drop in a document, spreadsheet or slide deck. DocGPT reads it and gets it ready, and you can watch each step.',
    },
    {
        title: 'Ask in plain language',
        text: 'Chat about one file or several. Answers arrive in seconds, with the sources attached.',
    },
    {
        title: 'Check the source',
        text: 'Click any citation to jump to the exact page, highlighted in your original file.',
    },
] as const;

/* Illustrative product scenes. The content inside them is sample content, not real data. */

const FILE_CHIPS = [
    { label: 'PDF', tone: 'danger', name: 'annual-report.pdf' },
    { label: 'DOC', tone: 'brand', name: 'interviews.docx' },
    { label: 'XLS', tone: 'success', name: 'survey.xlsx' },
] as const;

const AGENT_TASKS = [
    { title: 'Extract every deadline from 14 contracts', status: 'Done', dot: 'bg-success', progress: 100 },
    { title: 'Compare methods across 9 papers', status: 'Running', dot: 'bg-brand', progress: 62 },
    { title: 'Outline a thread from the interview', status: 'Queued', dot: 'bg-fg-4', progress: 0 },
] as const;

const citeChip =
    'mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-xs bg-highlight px-1 text-[10px] font-semibold text-highlight-fg';

const FEATURES: ReadonlyArray<{
    id: string;
    title: string;
    text: string;
    points: string[];
    visual: ReactNode;
}> = [
        {
            id: 'multi-document-chat',
            title: 'Chat across many documents at once',
            text: 'Put a whole project in one conversation. Ask a question and DocGPT searches every file, then tells you which file and page each part of the answer came from.',
            points: [
                'Compare, combine and cross-check several files in one answer',
                'Every claim links back to its file and page',
                'Add or remove files without starting over',
            ],
            visual: (
                <div className="flex flex-col gap-4 p-5">
                    <div className="flex flex-wrap gap-2">
                        {FILE_CHIPS.map((chip) => (
                            <span
                                key={chip.name}
                                className="inline-flex h-7 items-center gap-2 rounded-sm border border-line bg-surface px-2 text-small text-fg-2"
                            >
                                <span
                                    className={clsx(
                                        'grid h-4 min-w-7 place-items-center rounded-xs px-1 text-[9px] font-semibold text-fg',
                                        TONE_BADGE[chip.tone],
                                    )}
                                >
                                    {chip.label}
                                </span>
                                {chip.name}
                            </span>
                        ))}
                    </div>
                    <div className="ml-auto max-w-[85%] rounded-lg border border-line-subtle bg-surface px-3.5 py-2.5 text-ui text-fg">
                        Where do my sources disagree about next year’s growth?
                    </div>
                    <p className="text-ui leading-relaxed text-fg">
                        The annual report projects about 12% growth<span className={citeChip}>1</span>, while most
                        survey respondents expect closer to 8%<span className={citeChip}>3</span>. Two of the
                        interviewees explain the gap by pointing to hiring plans<span className={citeChip}>2</span>.
                    </p>
                </div>
            ),
        },
        {
            id: 'ai-agents',
            title: 'Hand bigger jobs to AI agents',
            text: 'Some questions are really tasks. Give an agent the job, like extracting every date or comparing a stack of papers, and come back to a finished result with sources.',
            points: [
                'Watch progress while agents work in the background',
                'Results stay linked to the pages they came from',
                'Run the same job again on new files',
            ],
            visual: (
                <ul className="flex flex-col gap-3 p-5">
                    {AGENT_TASKS.map((task) => (
                        <li key={task.title} className="flex flex-col gap-2.5 rounded-md border border-line bg-surface p-3.5">
                            <div className="flex items-start justify-between gap-3">
                                <span className="text-ui text-fg">{task.title}</span>
                                <span className="inline-flex shrink-0 items-center gap-1.5 text-small text-fg-2">
                                    <span className={clsx('size-1.5 rounded-full', task.dot)} />
                                    {task.status}
                                </span>
                            </div>
                            <div className="h-1 rounded-full bg-active">
                                <div className="h-1 rounded-full bg-brand" style={{ width: `${task.progress}%` }} />
                            </div>
                        </li>
                    ))}
                </ul>
            ),
        },
        {
            id: 'mcp-server',
            title: 'Bring your files into any AI app with MCP',
            text: 'DocGPT has an MCP server, so the assistants you already use can search and read your files. Ask Claude, Cursor or ChatGPT, and the answer comes from your own documents.',
            points: [
                'Works with any app that supports MCP',
                'Your files stay organized in DocGPT',
                'One connection, every assistant',
            ],
            visual: (
                <div className="flex flex-col gap-3 p-5 font-mono text-small">
                    <div className="rounded-md border border-line bg-surface px-3.5 py-3 font-sans text-ui text-fg">
                        Find the late payment clause in my lease files.
                    </div>
                    <div className="flex flex-col gap-1.5 rounded-md border border-line bg-canvas px-3.5 py-3 text-fg-3">
                        <span className="text-fg-2">docgpt · search_files</span>
                        <span>query: “late payment clause”</span>
                        <span className="text-success">→ 2 files, 3 passages found</span>
                    </div>
                    <p className="font-sans text-ui leading-relaxed text-fg">
                        Late payments incur a 5% fee after a 7-day grace period<span className={citeChip}>1</span>.
                    </p>
                    <div className="flex flex-wrap gap-2 font-sans">
                        {['Claude', 'ChatGPT', 'Cursor', 'Any MCP app'].map((name) => (
                            <span
                                key={name}
                                className="inline-flex h-6 items-center rounded-full bg-hover px-2.5 text-small text-fg-2"
                            >
                                {name}
                            </span>
                        ))}
                    </div>
                </div>
            ),
        },
    ];

const MORE_FEATURES = [
    {
        title: 'Answers with sources',
        text: 'Every answer shows where it came from, so you can trust it or check it.',
        icon: <CheckIcon size={18} />,
    },
    {
        title: 'Jump to the source',
        text: 'Click a citation and the preview scrolls to the page and highlights the passage.',
        icon: <SearchIcon size={18} />,
    },
    {
        title: 'Searchable history',
        text: 'Every chat is saved and searchable, grouped by day. Rename or delete any chat.',
        icon: <PencilIcon size={18} />,
    },
    {
        title: 'See your file get ready',
        text: 'Follow upload, reading and indexing step by step, and start typing while it finishes.',
        icon: <ChevronDownIcon size={18} />,
    },
    {
        title: 'Light and dark',
        text: 'Easy on the eyes at any hour, and built to work with a keyboard.',
        icon: <CheckIcon size={18} />,
    },
    {
        title: 'Drop in anything',
        text: 'Drag a file onto the page to start a chat, or pick one you uploaded before.',
        icon: <SearchIcon size={18} />,
    },
] as const;

const standardPrice = getPlanPrice(PLANS[0], 'month', 'USD');
const proPrice = getPlanPrice(PLANS[1], 'month', 'USD');

const FAQ = [
    {
        q: 'What is DocGPT?',
        a: 'DocGPT is an agentic file assistant. You upload documents, spreadsheets and slides, then ask questions in plain language. Answers come with sources, and AI agents can take on bigger jobs like extracting or comparing across files.',
    },
    {
        q: 'Which file types does it support?',
        a: 'PDF, Word, Excel, PowerPoint and text files today, with more formats being added until all 20 types on this page are supported.',
    },
    {
        q: 'Can I chat with several files at once?',
        a: 'Yes. Multi-document chat lets you put several files in one conversation, and each answer shows which file and page it came from.',
    },
    {
        q: 'What are AI agents here?',
        a: 'Agents are longer jobs you hand off, like extracting every deadline from a folder of contracts or comparing methods across papers. You can watch progress, and every result links back to its source.',
    },
    {
        q: 'What is the MCP server?',
        a: 'MCP is an open standard that lets AI apps use outside tools. DocGPT’s MCP server lets assistants such as Claude, ChatGPT or Cursor search and read your files, so you can work from the app you already use.',
    },
    {
        q: 'How much does it cost?',
        a: `Standard is ${formatMoney(standardPrice.perMonth, standardPrice.currency)} per month and Pro is ${formatMoney(proPrice.perMonth, proPrice.currency)} per month. Every plan starts with a ${TRIAL_DAYS}-day free trial, and paying yearly saves ${YEARLY_DISCOUNT_PERCENT}%.`,
    },
    {
        q: 'Can I cancel any time?',
        a: 'Yes. You can cancel from your billing page, and your plan stays active until the end of the period you’ve already paid for.',
    },
] as const;

/* ------------------------------------------------------------------------------------------
   The page
   ------------------------------------------------------------------------------------------ */

export function LandingPage() {
    return (
        <div className="min-h-dvh bg-canvas text-fg">
            <a
                href="#main"
                className="sr-only z-50 rounded-sm bg-elevated px-3 py-2 text-ui text-fg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
            >
                Skip to content
            </a>

            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-line-subtle bg-canvas/85 backdrop-blur">
                <div className={clsx(WRAP, 'flex h-14 items-center gap-6')}>
                    <Logo href="/" />
                    <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
                        {NAV.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="rounded-sm px-2.5 py-1.5 text-ui text-fg-2 transition-colors hover:bg-hover hover:text-fg"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="ml-auto flex items-center gap-2">
                        <LinkButton href={LOG_IN_HREF} variant="ghost" className="hidden sm:inline-flex">
                            Log in
                        </LinkButton>
                        <LinkButton href={SIGN_UP_HREF}>Start free trial</LinkButton>

                        {/* Mobile menu: a native <details>, so the page needs no JavaScript. */}
                        <details className="group relative md:hidden">
                            <summary
                                aria-label="Menu"
                                className="grid size-8 cursor-pointer list-none place-items-center rounded-sm text-fg-2 transition-colors hover:bg-hover hover:text-fg [&::-webkit-details-marker]:hidden"
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    aria-hidden="true"
                                    className="group-open:hidden"
                                >
                                    <path d="M4 7h16M4 12h16M4 17h16" />
                                </svg>
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    aria-hidden="true"
                                    className="hidden group-open:block"
                                >
                                    <path d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </summary>
                            <nav
                                aria-label="Mobile"
                                className="absolute right-0 top-10 flex w-56 flex-col rounded-md border border-line bg-elevated p-1 shadow-lg"
                            >
                                {NAV.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        className="rounded-xs px-2.5 py-2 text-ui text-fg-2 hover:bg-hover hover:text-fg"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                                <Link
                                    href={LOG_IN_HREF}
                                    className="rounded-xs px-2.5 py-2 text-ui text-fg-2 hover:bg-hover hover:text-fg"
                                >
                                    Log in
                                </Link>
                            </nav>
                        </details>
                    </div>
                </div>
            </header>

            <main id="main">
                {/* Hero */}
                <section className="overflow-hidden pb-4 pt-16 md:pt-24">
                    <div className={clsx(WRAP, 'flex flex-col items-center text-center')}>
                        <h1 className="max-w-[820px] text-[44px] font-medium leading-[1.05] tracking-tight text-fg sm:text-6xl md:text-[64px]">
                            Ask your files{' '}
                            <span className="rounded-sm bg-highlight-soft px-1.5 box-decoration-clone">anything</span>.
                            <br className="hidden sm:block" /> Let agents do the rest.
                        </h1>
                        <p className="mt-6 max-w-[620px] text-chat leading-relaxed text-fg-3 md:text-lg">
                            DocGPT is an agentic file assistant. Chat across all your documents, hand bigger jobs
                            to AI agents, and plug your files into the AI apps you already use with MCP.
                        </p>
                        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
                            <Link href={SIGN_UP_HREF} className={CTA_PRIMARY}>
                                Start your {TRIAL_DAYS}-day free trial
                            </Link>
                            <a href="#how" className={CTA_SECONDARY}>
                                See how it works
                            </a>
                        </div>
                        <p className="mt-4 text-ui text-fg-3">
                            {TRIAL_DAYS}-day free trial, then from{' '}
                            {formatMoney(standardPrice.perMonth, standardPrice.currency)} per month.
                        </p>
                        <p className="mt-8 text-small text-fg-3">
                            PDF · Word · Excel · PowerPoint · Text · and more
                        </p>
                    </div>

                    {/* Product scene. Decorative: the label below describes it for screen readers. */}
                    <div
                        role="img"
                        aria-label="The DocGPT app: a chat answer with numbered sources beside the highlighted page in the original PDF"
                        className="relative mx-auto mt-14 w-full max-w-[1040px] px-6"
                    >
                        <div
                            aria-hidden="true"
                            className="overflow-hidden rounded-lg border border-line bg-panel shadow-lg"
                        >
                            <div className="flex h-9 items-center gap-1.5 border-b border-line-subtle px-3.5">
                                <span className="size-2.5 rounded-full bg-active" />
                                <span className="size-2.5 rounded-full bg-active" />
                                <span className="size-2.5 rounded-full bg-active" />
                            </div>
                            <div className="grid h-[420px] text-left md:grid-cols-[200px_minmax(0,1fr)_280px]">
                                <div className="hidden flex-col gap-1 border-r border-line-subtle p-3 md:flex">
                                    <span className="mb-1 px-2 text-small font-medium text-fg-3">Today</span>
                                    {[
                                        { label: 'PDF', tone: 'danger', name: 'Employee handbook', active: true },
                                        { label: 'DOC', tone: 'brand', name: 'Lease agreement', active: false },
                                        { label: 'XLS', tone: 'success', name: 'Sales by region', active: false },
                                        { label: 'PPT', tone: 'warning', name: 'Investor deck', active: false },
                                    ].map((row) => (
                                        <div
                                            key={row.name}
                                            className={clsx(
                                                'flex h-8 items-center gap-2 rounded-sm px-2 text-ui',
                                                row.active ? 'bg-active text-fg' : 'text-fg-2',
                                            )}
                                        >
                                            <span
                                                className={clsx(
                                                    'grid size-5 shrink-0 place-items-center rounded-xs text-[8px] font-semibold text-fg',
                                                    TONE_BADGE[row.tone as Tone],
                                                )}
                                            >
                                                {row.label}
                                            </span>
                                            <span className="truncate">{row.name}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-col gap-4 bg-canvas p-5 text-ui">
                                    <div className="ml-auto max-w-[85%] rounded-lg border border-line-subtle bg-surface px-3.5 py-2.5 text-fg">
                                        What’s the policy on remote work?
                                    </div>
                                    <p className="leading-relaxed text-fg">
                                        Employees can work remotely up to <strong className="font-semibold">three days a week</strong>{' '}
                                        with manager approval<span className={citeChip}>1</span>. A signed remote-work
                                        agreement is required before the first remote day<span className={citeChip}>2</span>.
                                    </p>
                                    <div className="mt-auto flex h-11 items-center rounded-lg border border-line bg-surface px-3.5 text-fg-3">
                                        Ask anything about this file
                                    </div>
                                </div>

                                <div className="hidden flex-col gap-3 border-l border-line-subtle p-3 md:flex">
                                    <div className="flex items-center justify-between text-small text-fg-3">
                                        <span>employee-handbook.pdf</span>
                                        <span>Page 12</span>
                                    </div>
                                    <div className="flex flex-1 flex-col gap-2 rounded-sm bg-white p-4">
                                        <div className="mb-1 h-2.5 w-1/2 rounded-xs bg-black/30" />
                                        <div className="h-1.5 w-full rounded-xs bg-black/10" />
                                        <div className="h-1.5 w-[92%] rounded-xs bg-black/10" />
                                        <div className="h-1.5 w-[97%] rounded-xs bg-black/10" />
                                        <div className="my-1.5 flex flex-col gap-2 rounded-xs bg-highlight/70 py-1.5">
                                            <div className="h-1.5 w-full rounded-xs bg-black/25" />
                                            <div className="h-1.5 w-[88%] rounded-xs bg-black/25" />
                                        </div>
                                        <div className="h-1.5 w-[95%] rounded-xs bg-black/10" />
                                        <div className="h-1.5 w-[90%] rounded-xs bg-black/10" />
                                        <div className="h-1.5 w-1/2 rounded-xs bg-black/10" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-6 bottom-0 h-1/4 bg-linear-to-t from-canvas to-transparent"
                        />
                    </div>
                </section>

                {/* Who it's for */}
                <section id="who" className={SECTION}>
                    <div className={WRAP}>
                        <div className="flex flex-col gap-3">
                            <h2 className={H2}>Who is DocGPT for?</h2>
                            <p className={LEAD}>
                                Anyone who spends their day inside documents, and wants answers instead of searching.
                            </p>
                        </div>
                        <ul className="mt-12 grid gap-4 md:grid-cols-3">
                            {AUDIENCES.map((audience) => (
                                <li
                                    key={audience.id}
                                    className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-6"
                                >
                                    <span className="grid size-9 place-items-center rounded-md bg-active text-fg-2">
                                        {audience.icon}
                                    </span>
                                    <div className="flex flex-col gap-2">
                                        <h3 className="text-chat font-medium text-fg">{audience.title}</h3>
                                        <p className="text-ui leading-relaxed text-fg-3">{audience.lead}</p>
                                    </div>
                                    <ul className="flex flex-col gap-2.5 border-t border-line-subtle pt-5">
                                        {audience.points.map((point) => (
                                            <li key={point} className="flex items-start gap-2.5 text-ui text-fg-2">
                                                <CheckIcon className="mt-0.5 shrink-0 text-fg-3" />
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* How it works */}
                <section id="how" className={clsx(SECTION, 'border-y border-line-subtle bg-panel')}>
                    <div className={WRAP}>
                        <div className="flex flex-col gap-3">
                            <h2 className={H2}>From file to answer in three steps</h2>
                            <p className={LEAD}>No setup, no prompts to learn. Upload, ask, and check.</p>
                        </div>
                        <ol className="mt-12 grid gap-8 md:grid-cols-3">
                            {STEPS.map((step, index) => (
                                <li key={step.title} className="flex flex-col gap-3">
                                    <span className="grid size-8 place-items-center rounded-full border border-line-strong text-ui font-medium text-fg-2">
                                        {index + 1}
                                    </span>
                                    <h3 className="text-chat font-medium text-fg">{step.title}</h3>
                                    <p className="text-ui leading-relaxed text-fg-3">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Features */}
                <section id="features" className={SECTION}>
                    <div className={WRAP}>
                        <div className="flex flex-col gap-3">
                            <h2 className={H2}>More than a chat box</h2>
                            <p className={LEAD}>
                                DocGPT starts with answers you can check, then goes further.
                            </p>
                        </div>

                        <div className="mt-16 flex flex-col gap-20 md:gap-28">
                            {FEATURES.map((feature, index) => (
                                <article
                                    key={feature.id}
                                    className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                                >
                                    <div className={clsx('flex flex-col gap-5', index % 2 === 1 && 'lg:order-2')}>
                                        <h3 className="text-2xl font-medium leading-tight tracking-tight text-fg md:text-[28px]">
                                            {feature.title}
                                        </h3>
                                        <p className="text-chat leading-relaxed text-fg-3">{feature.text}</p>
                                        <ul className="flex flex-col gap-2.5">
                                            {feature.points.map((point) => (
                                                <li key={point} className="flex items-start gap-2.5 text-ui text-fg-2">
                                                    <CheckIcon className="mt-0.5 shrink-0 text-fg-3" />
                                                    {point}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div
                                        aria-hidden="true"
                                        className="overflow-hidden rounded-lg border border-line bg-panel"
                                    >
                                        {feature.visual}
                                    </div>
                                </article>
                            ))}
                        </div>

                        <ul className="mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {MORE_FEATURES.map((feature) => (
                                <li
                                    key={feature.title}
                                    className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5"
                                >
                                    <span className="grid size-8 place-items-center rounded-md bg-active text-fg-2">
                                        {feature.icon}
                                    </span>
                                    <h3 className="text-ui font-medium text-fg">{feature.title}</h3>
                                    <p className="text-ui leading-relaxed text-fg-3">{feature.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* File types */}
                <section id="file-types" className={clsx(SECTION, 'border-y border-line-subtle bg-panel')}>
                    <div className={WRAP}>
                        <div className="flex flex-col gap-3">
                            <h2 className={H2}>20 file types. One assistant.</h2>
                            <p className={LEAD}>
                                Documents, spreadsheets, slides, notes and more. Drop them in and ask.
                            </p>
                        </div>
                        <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                            {FILE_TYPES.map((type) => (
                                <li
                                    key={type.ext}
                                    className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface px-3 pb-4 pt-5 text-center"
                                >
                                    <svg
                                        viewBox="0 0 40 48"
                                        width="44"
                                        height="52"
                                        fill="none"
                                        role="img"
                                        aria-label={`${type.ext.toUpperCase()} file`}
                                        className={TONE_TEXT[type.tone]}
                                    >
                                        <path
                                            d="M9 3h16l10 10v29a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M25 3v7a3 3 0 0 0 3 3h7"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinejoin="round"
                                        />
                                        <rect
                                            x="9"
                                            y="26"
                                            width="24"
                                            height="12"
                                            rx="2.5"
                                            fill="currentColor"
                                            fillOpacity="0.2"
                                        />
                                        <text
                                            x="21"
                                            y="34.6"
                                            textAnchor="middle"
                                            fontSize="7.5"
                                            fontWeight="600"
                                            className="fill-fg"
                                        >
                                            {type.ext.toUpperCase()}
                                        </text>
                                    </svg>
                                    <div className="flex flex-col items-center gap-1">
                                        <span className="text-ui font-medium text-fg">{type.name}</span>
                                        {SHOW_SOON_LABELS && !type.live && (
                                            <span className="text-small text-fg-3">Coming soon</span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Pricing */}
                <section id="pricing" className={SECTION}>
                    <div className={WRAP}>
                        <div className="flex flex-col gap-3">
                            <h2 className={H2}>Simple pricing</h2>
                            <p className={LEAD}>
                                Start with a {TRIAL_DAYS}-day free trial. Pay yearly and save {YEARLY_DISCOUNT_PERCENT}%.
                            </p>
                        </div>
                        <div className="mt-12 grid gap-4 md:grid-cols-2">
                            {PLANS.map((plan) => {
                                const price = getPlanPrice(plan, 'month', 'USD');
                                return (
                                    <article
                                        key={plan.id}
                                        aria-labelledby={`landing-plan-${plan.id}`}
                                        className={clsx(
                                            'flex flex-col gap-6 rounded-lg border bg-surface p-6',
                                            plan.recommended ? 'border-brand' : 'border-line',
                                        )}
                                    >
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex items-center gap-2">
                                                <h3 id={`landing-plan-${plan.id}`} className="text-chat font-medium text-fg">
                                                    {plan.name}
                                                </h3>
                                                {plan.recommended && <Badge tone="brand">Recommended</Badge>}
                                            </div>
                                            <p className="text-ui text-fg-3">{plan.tagline}</p>
                                        </div>
                                        <p className="flex items-baseline gap-1.5">
                                            <span className="text-[40px] font-semibold leading-none tracking-tight text-fg">
                                                {formatMoney(price.perMonth, price.currency)}
                                            </span>
                                            <span className="text-ui text-fg-3">per month</span>
                                        </p>
                                        <LinkButton
                                            href={SIGN_UP_HREF}
                                            variant={plan.recommended ? 'primary' : 'secondary'}
                                            size="lg"
                                            fullWidth
                                        >
                                            Start {TRIAL_DAYS}-day free trial
                                        </LinkButton>
                                        <ul className="flex flex-col gap-2.5 border-t border-line-subtle pt-6">
                                            {plan.features.map((feature) => (
                                                <li key={feature} className="flex items-start gap-2.5 text-ui text-fg-2">
                                                    <CheckIcon className="mt-0.5 shrink-0 text-fg-3" />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section id="faq" className={clsx(SECTION, 'border-t border-line-subtle bg-panel')}>
                    <div className={clsx(WRAP, 'max-w-[800px]')}>
                        <h2 className={H2}>Frequently asked questions</h2>
                        <div className="mt-10 divide-y divide-line border-y border-line">
                            {FAQ.map((item) => (
                                <details key={item.q} className="group py-1">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-chat font-medium text-fg [&::-webkit-details-marker]:hidden">
                                        {item.q}
                                        <ChevronDownIcon
                                            size={18}
                                            className="shrink-0 text-fg-3 transition-transform group-open:rotate-180"
                                        />
                                    </summary>
                                    <p className="max-w-[640px] pb-5 text-ui leading-relaxed text-fg-3">{item.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Final call to action */}
                <section className="py-20 md:py-28">
                    <div className={WRAP}>
                        <div className="flex flex-col items-center gap-6 rounded-lg border border-line bg-surface px-6 py-16 text-center">
                            <h2 className="max-w-[640px] text-3xl font-medium leading-tight tracking-tight text-fg md:text-[40px]">
                                Ready to ask your files{' '}
                                <span className="rounded-sm bg-highlight-soft px-1.5 box-decoration-clone">anything</span>?
                            </h2>
                            <p className="max-w-[480px] text-chat text-fg-3">
                                Upload your first file and get a cited answer in minutes. Your first {TRIAL_DAYS} days
                                are free.
                            </p>
                            <Link href={SIGN_UP_HREF} className={CTA_PRIMARY}>
                                Start your {TRIAL_DAYS}-day free trial
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-line-subtle">
                <div className={clsx(WRAP, 'grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]')}>
                    <div className="flex flex-col gap-3">
                        <Logo href="/" />
                        <p className="max-w-[260px] text-ui text-fg-3">
                            The agentic file assistant. Ask your files anything.
                        </p>
                    </div>
                    <nav aria-label="Product" className="flex flex-col gap-2.5">
                        <h2 className="text-ui font-medium text-fg">Product</h2>
                        {NAV.slice(0, 4).map((item) => (
                            <a key={item.href} href={item.href} className="text-ui text-fg-3 hover:text-fg">
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <nav aria-label="Account" className="flex flex-col gap-2.5">
                        <h2 className="text-ui font-medium text-fg">Account</h2>
                        <Link href={LOG_IN_HREF} className="text-ui text-fg-3 hover:text-fg">
                            Log in
                        </Link>
                        <Link href={SIGN_UP_HREF} className="text-ui text-fg-3 hover:text-fg">
                            Sign up
                        </Link>
                    </nav>
                    <nav aria-label="Legal" className="flex flex-col gap-2.5">
                        <h2 className="text-ui font-medium text-fg">Legal</h2>
                        <Link href="/terms" className="text-ui text-fg-3 hover:text-fg">
                            Terms of Service
                        </Link>
                        <Link href="/privacy" className="text-ui text-fg-3 hover:text-fg">
                            Privacy Policy
                        </Link>
                    </nav>
                </div>
                <div className={clsx(WRAP, 'border-t border-line-subtle py-6 text-small text-fg-3')}>
                    © {new Date().getFullYear()} DocGPT. All rights reserved.
                </div>
            </footer>
        </div>
    );
}