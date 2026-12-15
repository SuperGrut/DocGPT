export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { AfterActivate } from '@docgpt/frontend/components/auth/after.activate';
// import { isGeneralServerSide } from '@docgpt/helpers/utils/is.general.server.side';
// export const metadata: Metadata = {
//   title: `${
//     isGeneralServerSide() ? 'Postiz' : 'Gitroom'
//   } - Activate your account`,
//   description: '',
// };
export default async function Auth() {
    return <AfterActivate />;
}