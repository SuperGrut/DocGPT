import clsx from 'clsx';
import { AlertIcon, CheckIcon } from '@docgpt/react/form/icons';
import type { FileView } from '@docgpt/react/helpers/files/file.status';
import { FILE_STEPS } from '@docgpt/react/helpers/files/file.status.config';

type StepState = 'done' | 'active' | 'failed' | 'todo';

/** The four calm steps: Upload, Read, Index, Ready. */
export function FileProgressSteps({ view }: { view: FileView }) {
    const activeIndex = FILE_STEPS.findIndex((s) => s.id === view.step);

    const stateOf = (index: number): StepState => {
        if (view.phase === 'ready') return 'done';
        if (index < activeIndex) return 'done';
        if (index === activeIndex) return view.phase === 'failed' ? 'failed' : 'active';
        return 'todo';
    };

    return (
        <ol aria-label="Processing steps" className="grid grid-cols-4">
            {FILE_STEPS.map((step, index) => {
                const state = stateOf(index);
                return (
                    <li
                        key={step.id}
                        aria-current={state === 'active' || state === 'failed' ? 'step' : undefined}
                        className="flex flex-col gap-2"
                    >
                        <div className="flex items-center">
                            <span
                                className={clsx(
                                    'grid size-5 shrink-0 place-items-center rounded-full border-2',
                                    state === 'done' && 'border-brand bg-brand text-brand-fg',
                                    state === 'active' && 'border-brand text-brand',
                                    state === 'failed' && 'border-danger text-danger',
                                    state === 'todo' && 'border-line-strong',
                                )}
                            >
                                {state === 'done' && <CheckIcon size={12} />}
                                {state === 'active' && <span className="size-1.5 rounded-full bg-brand" />}
                                {state === 'failed' && <AlertIcon size={12} />}
                            </span>
                            {index < FILE_STEPS.length - 1 && (
                                <span
                                    aria-hidden="true"
                                    className={clsx('mx-1.5 h-px flex-1', state === 'done' ? 'bg-brand' : 'bg-line')}
                                />
                            )}
                        </div>
                        <span className={clsx('text-small', state === 'todo' ? 'text-fg-3' : 'text-fg')}>
                            {step.label}
                            <span className="sr-only">
                                {state === 'done' ? ', done' : state === 'active' ? ', in progress' : state === 'failed' ? ', failed' : ''}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}