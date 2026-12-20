import type { Metadata } from 'next';
import { BillingView } from '@docgpt/frontend/components/billing/billing.view';

export const metadata: Metadata = { title: 'Billing | DocGPT' };

export default async function BillingPage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string }>;
}) {
    const { status } = await searchParams;
    return <BillingView status={status} />;
}