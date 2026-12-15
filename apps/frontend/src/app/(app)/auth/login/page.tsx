import type { Metadata } from 'next';
import { Login } from '@docgpt/frontend/components/auth/login';

export const metadata: Metadata = { title: 'Sign in | DocGPT' };

export default function LoginPage() {
    return <Login />;
}