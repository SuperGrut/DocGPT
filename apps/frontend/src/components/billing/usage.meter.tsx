import { Progress } from '@docgpt/react/form/progress';
import { describeUsage, type UsageItemDto } from '@docgpt/react/billing/billing';

export function UsageMeters({ usage }: { usage: UsageItemDto[] }) {
    if (usage.length === 0) return null;
    return (
        <ul className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-5">
            {usage.map((item) => {
                const { label, text, percent } = describeUsage(item);
                return (
                    <li key={item.key} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between gap-3 text-ui">
                            <span className="font-medium text-fg">{label}</span>
                            <span className="text-fg-3">{text}</span>
                        </div>
                        {percent !== null && (
                            <Progress
                                value={percent}
                                label={`${label} usage`}
                                size="md"
                                tone={percent >= 95 ? 'danger' : 'brand'}
                            />
                        )}
                    </li>
                );
            })}
        </ul>
    );
}