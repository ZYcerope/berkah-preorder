"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LoaderCircle,
  LockKeyhole,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  loginInputSchema,
  signupInputSchema,
  type LoginInput,
  type SignupInput,
} from "@/features/auth/schemas";
import type { CaptchaChallenge } from "@/services/auth/captcha";
import { cn } from "@/lib/utils";

type LoginFormProps = {
  redirectTo?: string;
  variant?: "default" | "gateway";
  supportHref?: string;
  initialCaptcha: CaptchaChallenge;
};

type AuthResponsePayload = {
  message?: string;
  redirectTo?: string;
  captcha?: CaptchaChallenge;
} | null;

export function LoginForm({
  redirectTo,
  variant = "default",
  supportHref = "/access-help",
  initialCaptcha,
}: LoginFormProps) {
  const router = useRouter();
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signUpError, setSignUpError] = useState<string | null>(null);
  const [captcha, setCaptcha] = useState(initialCaptcha);
  const [isSignInPending, startSignInTransition] = useTransition();
  const [isSignUpPending, startSignUpTransition] = useTransition();
  const [isCaptchaRefreshing, startCaptchaRefresh] = useTransition();
  const isGateway = variant === "gateway";

  const signInForm = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: {
      email: "",
      password: "",
      captchaToken: initialCaptcha.captchaToken,
      captchaAnswer: "",
      redirectTo: redirectTo || "/admin",
      rememberMe: true,
    },
  });

  const signUpForm = useForm<SignupInput>({
    resolver: zodResolver(signupInputSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      redirectTo: redirectTo || "/admin/setup",
      rememberMe: true,
    },
  });

  const fieldLabelClass = cn(isGateway && "text-sm font-medium text-white/74");
  const fieldIconClass = cn(
    "pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2",
    isGateway ? "text-slate-500" : "text-muted-foreground",
  );
  const fieldInputClass = cn(
    "pl-11",
    isGateway &&
      "border-white/18 bg-white/94 text-slate-950 placeholder:text-slate-500 focus-visible:ring-white/50",
  );
  const fieldErrorClass = cn(
    "text-sm",
    isGateway ? "text-[#ffb7a5]" : "text-destructive",
  );
  const helpLinkClass = cn(
    "text-sm underline-offset-4 transition hover:underline",
    isGateway ? "text-white/78 hover:text-white" : "text-primary",
  );
  const checkboxClass = cn(
    "size-4 rounded border",
    isGateway
      ? "border-white/30 bg-white/10 accent-[#df6f24]"
      : "border-border accent-primary",
  );

  function applyCaptchaChallenge(nextCaptcha: CaptchaChallenge) {
    setCaptcha(nextCaptcha);
    signInForm.setValue("captchaToken", nextCaptcha.captchaToken, {
      shouldDirty: true,
    });
    signInForm.setValue("captchaAnswer", "", {
      shouldDirty: true,
      shouldValidate: false,
    });
    signInForm.clearErrors("captchaAnswer");
  }

  function refreshCaptcha() {
    startCaptchaRefresh(async () => {
      try {
        const response = await fetch("/api/auth/captcha", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response
          .json()
          .catch(() => null)) as AuthResponsePayload;

        if (!response.ok || !payload?.captcha) {
          const message =
            payload?.message ||
            "Challenge keamanan belum bisa diperbarui. Coba lagi sebentar.";
          toast.error(message);
          return;
        }

        applyCaptchaChallenge(payload.captcha);
        toast.success("Challenge keamanan diperbarui.");
      } catch {
        toast.error(
          "Challenge keamanan belum bisa diperbarui. Coba lagi sebentar.",
        );
      }
    });
  }

  async function submitAuth(
    endpoint: "/api/auth/login" | "/api/auth/signup",
    values: LoginInput | SignupInput,
    onError: (message: string | null) => void,
    successMessage: string,
    fallbackRedirect: string,
  ) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const payload = (await response
        .json()
        .catch(() => null)) as AuthResponsePayload;

      if (endpoint === "/api/auth/login" && payload?.captcha) {
        applyCaptchaChallenge(payload.captcha);
      }

      if (!response.ok) {
        const nextError =
          payload?.message ||
          (endpoint === "/api/auth/signup"
            ? "Pendaftaran belum berhasil."
            : "Login belum berhasil.");
        onError(nextError);
        toast.error(nextError);
        return;
      }

      toast.success(successMessage);
      router.push(payload?.redirectTo || fallbackRedirect);
      router.refresh();
    } catch {
      const nextError =
        endpoint === "/api/auth/signup"
          ? "Pendaftaran sedang tidak bisa diproses. Coba beberapa saat lagi."
          : "Login sedang tidak bisa diproses. Coba beberapa saat lagi.";
      onError(nextError);
      toast.error(nextError);
    }
  }

  const onSignInSubmit = signInForm.handleSubmit((values) => {
    setSignInError(null);

    startSignInTransition(async () => {
      await submitAuth(
        "/api/auth/login",
        values,
        setSignInError,
        "Berhasil masuk ke BerkahPreorder.",
        "/admin",
      );
    });
  });

  const onSignUpSubmit = signUpForm.handleSubmit((values) => {
    setSignUpError(null);

    startSignUpTransition(async () => {
      await submitAuth(
        "/api/auth/signup",
        values,
        setSignUpError,
        "Akun berhasil dibuat. Selamat datang di BerkahPreorder.",
        "/admin/setup",
      );
    });
  });

  return (
    <Tabs defaultValue="signin" className="space-y-5">
      <TabsList
        className={cn(
          "grid w-full grid-cols-2",
          isGateway && "border border-white/10 bg-white/6 text-white/62",
        )}
      >
        <TabsTrigger
          value="signin"
          className={cn(
            isGateway &&
              "data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=inactive]:text-white/72",
          )}
        >
          Masuk
        </TabsTrigger>
        <TabsTrigger
          value="signup"
          className={cn(
            isGateway &&
              "data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=inactive]:text-white/72",
          )}
        >
          Daftar
        </TabsTrigger>
      </TabsList>

      <TabsContent value="signin" className="mt-0">
        <form
          className={cn("space-y-5", isGateway && "space-y-4")}
          onSubmit={onSignInSubmit}
        >
          <div className="space-y-2">
            <Label htmlFor="signin-email" className={fieldLabelClass}>
              Email
            </Label>
            <div className="relative">
              <Mail className={fieldIconClass} />
              <Input
                id="signin-email"
                type="email"
                placeholder="admin@berkahpreorder.local"
                suppressHydrationWarning
                className={fieldInputClass}
                aria-invalid={Boolean(signInForm.formState.errors.email)}
                {...signInForm.register("email")}
              />
            </div>
            <p className={fieldErrorClass}>
              {signInForm.formState.errors.email?.message}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="signin-password" className={fieldLabelClass}>
              Password
            </Label>
            <div className="relative">
              <LockKeyhole className={fieldIconClass} />
              <Input
                id="signin-password"
                type="password"
                placeholder="Masukkan password akun"
                suppressHydrationWarning
                className={fieldInputClass}
                aria-invalid={Boolean(signInForm.formState.errors.password)}
                {...signInForm.register("password")}
              />
            </div>
            <p className={fieldErrorClass}>
              {signInForm.formState.errors.password?.message}
            </p>
          </div>

          <div
            className={cn(
              "rounded-[1.45rem] border px-4 py-4",
              isGateway
                ? "border-white/12 bg-white/7 text-white"
                : "border-border/70 bg-secondary/36 text-foreground",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl",
                    isGateway
                      ? "bg-white/10 text-white"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-semibold">CAPTCHA keamanan</p>
                  <p
                    id="signin-captcha-prompt"
                    className={cn(
                      "text-sm leading-6",
                      isGateway ? "text-white/78" : "text-muted-foreground",
                    )}
                  >
                    {captcha.prompt}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant={isGateway ? "ghost" : "outline"}
                size="sm"
                className={cn(
                  "shrink-0",
                  isGateway &&
                    "border-white/12 bg-white/8 text-white hover:bg-white/14 hover:text-white",
                )}
                onClick={refreshCaptcha}
                disabled={isCaptchaRefreshing || isSignInPending}
              >
                {isCaptchaRefreshing ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RefreshCw className="size-4" aria-hidden="true" />
                )}
                Ulangi
              </Button>
            </div>

            <div className="mt-4 space-y-2">
              <Label
                htmlFor="signin-captcha-answer"
                className={fieldLabelClass}
              >
                Jawaban CAPTCHA
              </Label>
              <Input
                id="signin-captcha-answer"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Ketik hasil hitung"
                suppressHydrationWarning
                className={cn(
                  "text-center text-lg font-semibold tracking-[0.18em]",
                  isGateway &&
                    "border-white/18 bg-white/94 text-slate-950 placeholder:text-slate-500 focus-visible:ring-white/50",
                )}
                aria-invalid={Boolean(
                  signInForm.formState.errors.captchaAnswer,
                )}
                {...signInForm.register("captchaAnswer")}
              />
              <p className={fieldErrorClass}>
                {signInForm.formState.errors.captchaAnswer?.message}
              </p>
            </div>
          </div>

          <input type="hidden" {...signInForm.register("captchaToken")} />
          <input type="hidden" {...signInForm.register("redirectTo")} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="signin-remember-me"
              className={cn(
                "inline-flex cursor-pointer items-center gap-2.5 text-sm",
                isGateway ? "text-white/78" : "text-muted-foreground",
              )}
            >
              <input
                id="signin-remember-me"
                type="checkbox"
                suppressHydrationWarning
                className={checkboxClass}
                {...signInForm.register("rememberMe")}
              />
              Ingat saya
            </label>

            <Link href={supportHref} className={helpLinkClass}>
              Lupa password?
            </Link>
          </div>

          {signInError ? (
            <div
              className={cn(
                "rounded-2xl border px-4 py-3 text-sm",
                isGateway
                  ? "border-[#ffb7a5]/28 bg-[#522418]/78 text-[#ffd0c2]"
                  : "border-destructive/20 bg-destructive/5 text-destructive",
              )}
              role="alert"
            >
              {signInError}
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className={cn(
              "w-full",
              isGateway &&
                "border-[#ea7f30]/60 bg-[linear-gradient(135deg,#d6671f,#f08d3c)] text-white shadow-[0_18px_40px_rgba(214,103,31,0.28)] hover:-translate-y-0.5 hover:bg-[linear-gradient(135deg,#d6671f,#f08d3c)]",
            )}
            suppressHydrationWarning
            disabled={isSignInPending || isCaptchaRefreshing}
          >
            {isSignInPending ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : null}
            Masuk sekarang
          </Button>
        </form>
      </TabsContent>

      <TabsContent value="signup" className="mt-0">
        <form
          className={cn("space-y-5", isGateway && "space-y-4")}
          onSubmit={onSignUpSubmit}
        >
          <div className="space-y-2">
            <Label htmlFor="signup-full-name" className={fieldLabelClass}>
              Nama lengkap
            </Label>
            <div className="relative">
              <UserRound className={fieldIconClass} />
              <Input
                id="signup-full-name"
                type="text"
                placeholder="Nama penanggung jawab akun"
                suppressHydrationWarning
                className={fieldInputClass}
                aria-invalid={Boolean(signUpForm.formState.errors.fullName)}
                {...signUpForm.register("fullName")}
              />
            </div>
            <p className={fieldErrorClass}>
              {signUpForm.formState.errors.fullName?.message}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="signup-email" className={fieldLabelClass}>
              Email
            </Label>
            <div className="relative">
              <Mail className={fieldIconClass} />
              <Input
                id="signup-email"
                type="email"
                placeholder="nama@berkahpreorder.local"
                suppressHydrationWarning
                className={fieldInputClass}
                aria-invalid={Boolean(signUpForm.formState.errors.email)}
                {...signUpForm.register("email")}
              />
            </div>
            <p className={fieldErrorClass}>
              {signUpForm.formState.errors.email?.message}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="signup-password" className={fieldLabelClass}>
                Password
              </Label>
              <div className="relative">
                <LockKeyhole className={fieldIconClass} />
                <Input
                  id="signup-password"
                  type="password"
                  placeholder="Minimal 8 karakter"
                  suppressHydrationWarning
                  className={fieldInputClass}
                  aria-invalid={Boolean(signUpForm.formState.errors.password)}
                  {...signUpForm.register("password")}
                />
              </div>
              <p className={fieldErrorClass}>
                {signUpForm.formState.errors.password?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="signup-confirm-password"
                className={fieldLabelClass}
              >
                Konfirmasi password
              </Label>
              <div className="relative">
                <LockKeyhole className={fieldIconClass} />
                <Input
                  id="signup-confirm-password"
                  type="password"
                  placeholder="Ulangi password"
                  suppressHydrationWarning
                  className={fieldInputClass}
                  aria-invalid={Boolean(
                    signUpForm.formState.errors.confirmPassword,
                  )}
                  {...signUpForm.register("confirmPassword")}
                />
              </div>
              <p className={fieldErrorClass}>
                {signUpForm.formState.errors.confirmPassword?.message}
              </p>
            </div>
          </div>

          <input type="hidden" {...signUpForm.register("redirectTo")} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="signup-remember-me"
              className={cn(
                "inline-flex cursor-pointer items-center gap-2.5 text-sm",
                isGateway ? "text-white/78" : "text-muted-foreground",
              )}
            >
              <input
                id="signup-remember-me"
                type="checkbox"
                suppressHydrationWarning
                className={checkboxClass}
                {...signUpForm.register("rememberMe")}
              />
              Tetap masuk
            </label>

            <Link href={supportHref} className={helpLinkClass}>
              Butuh bantuan akses?
            </Link>
          </div>

          {signUpError ? (
            <div
              className={cn(
                "rounded-2xl border px-4 py-3 text-sm",
                isGateway
                  ? "border-[#ffb7a5]/28 bg-[#522418]/78 text-[#ffd0c2]"
                  : "border-destructive/20 bg-destructive/5 text-destructive",
              )}
              role="alert"
            >
              {signUpError}
            </div>
          ) : null}

          <div
            className={cn(
              "rounded-2xl border px-4 py-3 text-sm leading-6",
              isGateway
                ? "border-white/12 bg-white/6 text-white/70"
                : "border-border/70 bg-secondary/40 text-muted-foreground",
            )}
          >
            Setelah akun dibuat, Anda langsung masuk dan diarahkan ke setup awal
            dashboard BerkahPreorder.
          </div>

          <Button
            type="submit"
            size="lg"
            className={cn(
              "w-full",
              isGateway &&
                "border-white/20 bg-white text-slate-950 shadow-[0_18px_40px_rgba(255,255,255,0.12)] hover:-translate-y-0.5 hover:bg-white",
            )}
            suppressHydrationWarning
            disabled={isSignUpPending}
          >
            {isSignUpPending ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : null}
            Buat akun
          </Button>
        </form>
      </TabsContent>
    </Tabs>
  );
}
