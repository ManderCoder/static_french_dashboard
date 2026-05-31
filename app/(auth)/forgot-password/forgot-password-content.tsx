"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForgotPassword } from "@/hooks/auth/useAuth";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [emailError, setEmailError] = useState("");
  const router = useRouter();

  const { mutate: requestReset, isPending: isSendingCode } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors: emailFieldErrors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: { email: "" },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    setEmailError("");
    requestReset(
      { email: data.email },
      {
        onSuccess: () => {
          router.push(
            `/reset-password?email=${encodeURIComponent(data.email)}`
          );
        },
        onError: (err) => {
          setEmailError(
            err.message || "Impossible d'envoyer le code. Réessayez plus tard."
          );
        },
      }
    );
  };

  return (
    <div className={cn("w-full transition-all duration-300", "max-w-lg")}>
      <div className="p-8 space-y-6">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-3xl font-bold text-center text-dark-green">
            Mot de passe oublié
          </h1>
          <p className=" text-xs sm:text-sm text-center text-dark-green max-w-md leading-relaxed">
            Entrez l&apos;adresse email de votre compte. Nous vous enverrons un
            code de réinitialisation par email.
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="forgot-email" className="sm:text-sm text-xs text-dark-green">
                Email
              </Label>
              <div className="relative">
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="Entrez votre email"
                  disabled={isSendingCode}
                  autoComplete="email"
                  {...register("email")}
                  className={cn(
                    "h-12 pr-4 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    emailFieldErrors.email
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green focus-visible:border-dark-green"
                  )}
                  aria-invalid={!!emailFieldErrors.email}
                />
              </div>
              {emailFieldErrors.email && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                  {emailFieldErrors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {emailError && (
              <div
                id="forgot-error"
                role="alert"
                className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50/80 border border-red-200 text-sm text-red-700 animate-in fade-in slide-in-from-top-2"
              >
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium">{emailError}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSendingCode}
              className={cn(
                "w-full h-12 rounded-xl font-semibold text-base transition-all duration-200 mt-4",
                "bg-dark-green text-lime-green",
                "hover:from-dark-green hover:to-neon-green",
                "hover:shadow-lg hover:shadow-dark-green/20",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "focus-visible:ring-2 focus-visible:ring-neon-green/50 focus-visible:ring-offset-2"
              )}
            >
              {isSendingCode ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Envoi du code...
                </span>
              ) : (
                "Continuer"
              )}
            </Button>

            <div className="text-center mt-6 sm:text-sm text-xs text-dark-green">
              <Link
                href="/login"
                className="font-semibold text-dark-green hover:underline"
              >
                Retour à la connexion
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
