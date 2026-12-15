import { internalFetch } from '@docgpt/helpers/utils/internal.fetch';
export const dynamic = 'force-dynamic';
import { Register } from '@docgpt/frontend/components/auth/register';
import { Metadata } from 'next';
// import { isGeneralServerSide } from '@docgpt/helpers/utils/is.general.server.side';
import Link from 'next/link';
import RegisterPage from '@docgpt/frontend/components/auth/register.page';
// import { getT } from '@docgpt/react/translation/get.translation.service.backend';
// import { LoginWithOidc } from '@docgpt/frontend/components/auth/login.with.oidc';
// export const metadata: Metadata = {
//     title: `${isGeneralServerSide() ? 'Postiz' : 'Gitroom'} Register`,
//     description: '',
// };
export default async function Auth(params: { searchParams: Promise<{ provider: string }> }) {
    // const t = await getT();
    if (process.env.DISABLE_REGISTRATION === 'true') {
        const canRegister = (
            await (await internalFetch('/auth/can-register')).json()
        ).register;
        if (!canRegister && !(await params?.searchParams)?.provider) {
            return (
                <>
                    {/* <LoginWithOidc /> */}
                    <div className="text-center">
                        {/* {t('registration_is_disabled', 'Registration is disabled')} */}
                        Registration is disabled
                        <br />
                        <Link className="underline hover:font-bold" href="/auth/login">
                            {/* {t('login_instead', 'Login instead')} */}
                            Login instead
                        </Link>
                    </div>
                </>
            );
        }
    }
    return <RegisterPage />;
}