"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  REGEXP_ONLY_DIGITS,
} from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useResetPassword } from "@/hooks/auth/useAuth";

const resetPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
  otpCode: z
    .string()
    .length(6, "Le code doit contenir 6 chiffres")
    .regex(/^\d+$/, "Utilisez uniquement des chiffres"),
  newPassword: z
    .string()
    .min(1, "Le mot de passe est requis")
    .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

const OTP_SLOT_ERROR =
  "border-red-300 data-[active=true]:border-red-500 data-[active=true]:ring-red-200/50";

function ResetPasswordForm() {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") ?? "";

  const { mutate: resetPassword, isPending: isLoading } = useResetPassword();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: {
      email: emailParam,
      otpCode: "",
      newPassword: "",
    },
  });

  useEffect(() => {
    if (emailParam) {
      setValue("email", emailParam);
    }
  }, [emailParam, setValue]);

  const onSubmit = (data: ResetPasswordFormData) => {
    setError("");
    resetPassword(
      {
        email: data.email,
        otpCode: data.otpCode,
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          router.push("/login");
        },
        onError: (err) => {
          setError(
            err.message ||
              "Impossible de réinitialiser le mot de passe. Vérifiez le code ou réessayez."
          );
        },
      }
    );
  };

  const otpHasError = Boolean(errors.otpCode);
  const otpSlotClass = otpHasError ? OTP_SLOT_ERROR : undefined;

  return (
    <div className={cn("w-full transition-all duration-300", "max-w-lg")}>
      <div className="p-8 space-y-6">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-3xl font-bold text-center text-dark-green">
            Nouveau mot de passe
          </h1>
          <p className="text-sm text-center text-dark-green max-w-md leading-relaxed">
            Saisissez le code reçu par email et choisissez un nouveau mot de
            passe.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email" className="sm:text-sm text-xs text-dark-green">
                Email
              </Label>
              <Input
                id="reset-email"
                type="email"
                placeholder="Entrez votre email"
                disabled={isLoading}
                autoComplete="email"
                {...register("email")}
                className={cn(
                  "h-12 pr-4 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                  "focus-visible:ring-0 focus-visible:ring-offset-0",
                  errors.email
                    ? "border-red-300 focus-visible:border-red-500"
                    : "border-water-green focus-visible:border-dark-green"
                )}
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp-input" className="sm:text-sm text-xs text-dark-green">
                Code à 6 chiffres
              </Label>
              <Controller
                name="otpCode"
                control={control}
                render={({ field }) => (
                  <InputOTP
                    id="otp-input"
                    maxLength={6}
                    pattern={REGEXP_ONLY_DIGITS}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    disabled={isLoading}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    containerClassName="flex w-full  max-w-full flex-nowrap items-center justify-center"
                    className="bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border"
                  >
                    <InputOTPGroup className="justify-center">
                      <InputOTPSlot index={0} className={otpSlotClass} />
                      <InputOTPSlot index={1} className={otpSlotClass} />
                      <InputOTPSlot index={2} className={otpSlotClass} />
                      <InputOTPSlot index={3} className={otpSlotClass} />
                      <InputOTPSlot index={4} className={otpSlotClass} />
                      <InputOTPSlot index={5} className={otpSlotClass} />
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />
              {errors.otpCode && (
                <p className="text-xs text-red-600 mt-1">{errors.otpCode.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-password" className="sm:text-sm text-xs text-dark-green">
                Nouveau mot de passe
              </Label>
              <div className="relative">
                <Input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Nouveau mot de passe"
                  disabled={isLoading}
                  autoComplete="new-password"
                  {...register("newPassword")}
                  className={cn(
                    "h-12 pr-12 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.newPassword
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green/50 focus-visible:border-dark-green"
                  )}
                  aria-invalid={!!errors.newPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-green/50 hover:text-dark-green transition-colors p-1"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.newPassword.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6 pt-2">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50/80 border border-red-200 text-sm text-red-700 animate-in fade-in slide-in-from-top-2"
              >
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className={cn(
                "w-full h-12 rounded-xl font-semibold text-base transition-all duration-200",
                "bg-dark-green text-lime-green",
                "hover:shadow-lg hover:shadow-dark-green/20",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "focus-visible:ring-2 focus-visible:ring-neon-green/50 focus-visible:ring-offset-2"
              )}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Réinitialisation...
                </span>
              ) : (
                "Réinitialiser le mot de passe"
              )}
            </Button>

            <div className="text-center text-sm text-dark-green">
              
              <span className="mx-2 text-dark-green/40">·</span>
              <Link
                href="/login"
                className="font-semibold text-dark-green hover:underline"
              >
                Connexion
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "w-full max-w-lg p-8 flex items-center justify-center text-dark-green"
          )}
        >
          <Loader2 className="h-8 w-8 animate-spin opacity-70" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
