import { createCaptchaChallenge } from "@/services/auth/captcha";
import { EntryGatewayPage } from "@/features/entry/components/entry-gateway-page";

type LoginPageProps = {
  searchParams: Promise<{
    redirectTo?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const captcha = await createCaptchaChallenge();

  return <EntryGatewayPage redirectTo={params.redirectTo} captcha={captcha} />;
}
