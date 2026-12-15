import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthSplitLayout } from '@docgpt/frontend/components/auth/split.layout';
import { Register } from '@docgpt/frontend/components/auth/register';

export const metadata: Metadata = { title: 'Create account | DocGPT' };

export default function RegisterPage() {
    return (
        <>
            {/* Register reads the URL (?provider=&code=), so Next needs a Suspense boundary */}
            <Suspense fallback={null}>
                <Register />
            </Suspense>
        </>
    );
}