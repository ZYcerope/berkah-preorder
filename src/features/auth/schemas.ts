import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter.")
  .max(72, "Password maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf.")
  .regex(/\d/, "Password harus mengandung angka.");

export const loginInputSchema = z.object({
  email: z.string().trim().email("Masukkan email yang valid."),
  password: passwordSchema,
  captchaToken: z.string().uuid("Challenge keamanan perlu dimuat ulang."),
  captchaAnswer: z
    .string()
    .trim()
    .min(1, "Jawaban CAPTCHA wajib diisi.")
    .max(3, "Jawaban CAPTCHA terlalu panjang.")
    .regex(/^\d+$/, "Jawaban CAPTCHA harus berupa angka."),
  redirectTo: z.string().optional(),
  rememberMe: z.boolean(),
});

export const signupInputSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Nama lengkap minimal 3 karakter.")
      .max(80, "Nama lengkap maksimal 80 karakter."),
    email: z.string().trim().email("Masukkan email yang valid."),
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(8, "Konfirmasi password minimal 8 karakter."),
    redirectTo: z.string().optional(),
    rememberMe: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Konfirmasi password harus sama.",
      });
    }
  });

export type LoginInput = z.infer<typeof loginInputSchema>;
export type SignupInput = z.infer<typeof signupInputSchema>;
