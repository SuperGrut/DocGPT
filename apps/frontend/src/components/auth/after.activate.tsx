'use client';

import { useFetch } from '@docgpt/helpers/utils/custom.fetch';
import { LoadingComponent } from '@docgpt/frontend/components/layout/loading';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import useCookie from 'react-use-cookie';

export const AfterActivate = () => {
    const fetch = useFetch();
    const params = useParams();
    const [showLoader, setShowLoader] = useState(true);
    const run = useRef(false);
    const [datafast_visitor_id] = useCookie('datafast_visitor_id');

    useEffect(() => {
        if (!run.current) {
            run.current = true;
            loadCode();
        }
    }, []);
    const loadCode = useCallback(async () => {
        if (params.code) {
            const response = await fetch(`/auth/activate`, {
                method: 'POST',
                body: JSON.stringify({
                    code: params.code,
                    datafast_visitor_id,
                }),
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (response.headers.get('onboarding')) {
                return;
            }
            const { can } = await response.json();
            if (!can) {
                setShowLoader(false);
            }
        }
    }, []);
    return (
        <>
            {showLoader ? (
                <LoadingComponent />
            ) : (
                <p className="text-ui leading-relaxed text-fg-2">
                    This user is already activated,
                    <br />
                    <Link href="/auth/login" className="text-fg underline underline-offset-4">
                        Click here to go back to login
                    </Link>
                </p>
            )}
        </>
    );
};