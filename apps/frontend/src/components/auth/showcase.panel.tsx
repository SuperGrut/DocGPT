import clsx from 'clsx';

// PLACEHOLDER: replace with a real customer quote (and their permission) before launch.
const TESTIMONIAL = {
    quote:
        'I stopped scrolling through 200-page contracts. I ask a question and get the clause, with the page already highlighted.',
    name: 'Priya Nair',
    role: 'Operations lead, Northwind Legal',
};

const initials = (name: string) =>
    name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2);

/** A tiny three-pane copy of the real app: library, chat with a citation, source page. */
function MockApp() {
    return (
        <div className="grid h-[520px] w-[820px] grid-cols-[150px_minmax(0,1fr)_210px] overflow-hidden rounded-lg border border-line bg-canvas shadow-lg">
            <div className="flex flex-col gap-2.5 border-r border-line-subtle bg-panel p-3">
                <div className="h-5 w-16 rounded-xs bg-active" />
                <div className="h-7 rounded-sm bg-brand" />
                <div className="mt-2 flex flex-col gap-1.5">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className={clsx('h-7 rounded-sm', i === 0 ? 'bg-active' : 'bg-hover')} />
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-5 p-5">
                <div className="h-9 w-3/5 self-end rounded-lg bg-surface" />
                <div className="flex flex-col gap-2">
                    <div className="h-2 w-full rounded-xs bg-line-strong" />
                    <div className="h-2 w-[94%] rounded-xs bg-line-strong" />
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2/5 rounded-xs bg-line-strong" />
                        <div className="h-4 w-5 rounded-xs bg-highlight" />
                    </div>
                    <div className="h-2 w-[70%] rounded-xs bg-line-strong" />
                </div>
                <div className="mt-auto h-11 rounded-lg border border-line bg-surface" />
            </div>

            <div className="border-l border-line-subtle bg-panel p-3">
                <div className="flex h-full flex-col gap-2 rounded-sm bg-surface p-4">
                    <div className="mb-2 h-3 w-1/2 rounded-xs bg-line-strong" />
                    {[100, 92, 97].map((w) => (
                        <div key={w} className="h-1.5 rounded-xs bg-line" style={{ width: `${w}%` }} />
                    ))}
                    <div className="my-2 flex flex-col gap-2 rounded-xs bg-highlight-soft py-2">
                        <div className="h-1.5 w-full rounded-xs bg-highlight" />
                        <div className="h-1.5 w-[88%] rounded-xs bg-highlight" />
                    </div>
                    {[96, 90, 55].map((w) => (
                        <div key={w} className="h-1.5 rounded-xs bg-line" style={{ width: `${w}%` }} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export function ShowcasePanel() {
    return (
        <aside
            aria-label="Product preview"
            className="relative hidden overflow-hidden border-l border-line-subtle bg-panel min-[900px]:flex min-[900px]:flex-col"
        >
            {/* soft brand glow, top right */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_15%,color-mix(in_oklab,var(--brand)_20%,transparent),transparent)]"
            />

            {/* blurred, slightly tilted product mockup that bleeds off the edge */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[14%] top-[9%] origin-top-left -rotate-[4deg] select-none opacity-80 blur-[3px]"
            >
                <MockApp />
            </div>

            {/* fade so the quote stays readable */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-panel via-panel/85 to-transparent"
            />

            <figure className="relative z-10 mt-auto max-w-[480px] p-10">
                <blockquote className="text-lg leading-relaxed tracking-tight text-fg">
                    “{TESTIMONIAL.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="grid size-10 place-items-center rounded-full bg-brand/30 text-ui font-medium text-fg"
                    >
                        {initials(TESTIMONIAL.name)}
                    </span>
                    <span className="leading-snug">
                        <span className="block text-ui font-medium text-fg">{TESTIMONIAL.name}</span>
                        <span className="block text-small text-fg-2">{TESTIMONIAL.role}</span>
                    </span>
                </figcaption>
            </figure>
        </aside>
    );
}