import { createCaptchaChallenge } from "@/services/auth/captcha";
import { EntryGatewayPage } from "@/features/entry/components/entry-gateway-page";

type HomePageProps = {
  searchParams: Promise<{
    redirectTo?: string;
  }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const captcha = await createCaptchaChallenge();

  return <EntryGatewayPage redirectTo={params.redirectTo} captcha={captcha} />;
}
