'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@docgpt/react/form/button.1';
import { Dialog } from '@docgpt/react/form/dialog';

export interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    /** Red confirm button, for actions that remove or end something. */
    destructive?: boolean;
    /** Runs when confirmed. The dialog closes when it finishes, and stays open if it throws. */
    onConfirm: () => Promise<void> | void;
}

/** Cancel gets focus first, so pressing Enter by reflex never confirms. */
export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Cancel',
    destructive = false,
    onConfirm,
}: ConfirmDialogProps) {
    const [loading, setLoading] = useState(false);

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await onConfirm();
            onOpenChange(false);
        } catch {
            // The caller shows its own error message. Keep the dialog open so the user can retry.
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChange}
            title={title}
            description={description}
            size="sm"
            showClose={false}
            footer={
                <>
                    <Button variant="secondary" data-autofocus onClick={() => onOpenChange(false)}>
                        {cancelLabel}
                    </Button>
                    <Button
                        variant={destructive ? 'danger' : 'primary'}
                        loading={loading}
                        onClick={handleConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        />
    );
}