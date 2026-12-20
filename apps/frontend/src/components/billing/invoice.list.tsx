import { Badge } from '@docgpt/react/form/badge';
import {
    describeInvoiceStatus,
    formatDate,
    formatMoney,
    type InvoiceDto,
} from '@docgpt/react/billing/billing';

export function InvoiceList({ invoices }: { invoices: InvoiceDto[] }) {
    if (invoices.length === 0) {
        return (
            <p className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-ui text-fg-3">
                No invoices yet.
            </p>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[560px] text-left text-ui">
                <caption className="sr-only">Invoices</caption>
                <thead className="bg-panel text-small text-fg-3">
                    <tr>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                            Date
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                            Description
                        </th>
                        <th scope="col" className="px-4 py-2.5 text-right font-medium">
                            Amount
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                            Status
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                            <span className="sr-only">Receipt</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface">
                    {invoices.map((invoice) => {
                        const status = describeInvoiceStatus(invoice.status);
                        return (
                            <tr key={invoice.id}>
                                <td className="whitespace-nowrap px-4 py-3 text-fg-2">{formatDate(invoice.date)}</td>
                                <td className="px-4 py-3 text-fg">{invoice.description}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-right text-fg">
                                    {formatMoney(invoice.amount, invoice.currency)}
                                </td>
                                <td className="px-4 py-3">
                                    <Badge tone={status.tone}>{status.label}</Badge>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {invoice.receiptUrl && (
                                        <a
                                            href={invoice.receiptUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-fg-2 underline underline-offset-2 hover:text-fg"
                                        >
                                            View
                                            <span className="sr-only"> receipt for {formatDate(invoice.date)}</span>
                                        </a>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}