"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, AlertCircle, Loader2, Mail, ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { useLogin } from "@/hooks/auth/useAuth";
import { useVerifyEmail } from "@/hooks/account/useVerifyEmail";
import { useResendVerification } from "@/hooks/account/useResendVerification";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

function sanitizeCallbackUrl(raw: string | null): string {
  if (!raw) return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
  password: z
    .string()
    .min(1, "Le mot de passe est requis")
    .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginPageContent() {
  const [step, setStep] = useState<"login" | "verify">("login");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const prefillEmail = searchParams.get("email") ?? "";
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));

  const { mutate: loginUser, isPending: isLoading } = useLogin();
  const { mutate: verifyEmail, isPending: isVerifying } = useVerifyEmail();
  const { mutate: resendVerification, isPending: isResending } = useResendVerification();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: prefillEmail,
      password: "",
      rememberMe: false,
    },
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedEmail = localStorage.getItem("rememberedEmail");
      if (savedEmail && !prefillEmail) {
        setValue("email", savedEmail);
        setValue("rememberMe", true);
      }
    }
  }, [prefillEmail, setValue]);

  const onSubmit = (data: LoginFormData) => {
    setError("");
    loginUser(
      { email: data.email, password: data.password },
      {
        onSuccess: () => {
          if (data.rememberMe) {
            localStorage.setItem("rememberedEmail", data.email);
          } else {
            localStorage.removeItem("rememberedEmail");
          }
          toast.success("Connexion réussie");
          window.location.assign(callbackUrl);
        },
        onError: (err) => {
          if (err.emailVerificationRequired) {
            toast.warning("Veuillez vérifier votre email");
            setUnverifiedEmail(err.email || data.email);
            setStep("verify");
          } else {
            const errorMessage = err.message || "Identifiants invalides.";
            setError(errorMessage);
            toast.error(errorMessage);
          }
        },
      }
    );
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setVerifyError("Le code doit contenir 6 chiffres");
      return;
    }
    setVerifyError("");
    verifyEmail(
      { email: unverifiedEmail, otpCode },
      {
        onSuccess: () => {
          toast.success("Email vérifié avec succès");
          const target = `/login?email=${encodeURIComponent(unverifiedEmail)}`;
          window.location.assign(target);
        },
        onError: (err) => {
          const errorMessage = err.message || "Code invalide";
          setVerifyError(errorMessage);
          toast.error(errorMessage);
        },
      }
    );
  };

  const handleResend = () => {
    setVerifyError("");
    setOtpCode("");
    resendVerification(
      { email: unverifiedEmail },
      {
        onSuccess: () => {
          toast.success("Code de vérification renvoyé");
        },
        onError: (err) => {
          const errorMessage = err.message || "Erreur d'envoi";
          setVerifyError(errorMessage);
          toast.error(errorMessage);
        },
      }
    );
  };

  if (step === "verify") {
    return (
      <div className={cn("w-full transition-all duration-300", "max-w-md mx-auto")}>
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="h-12 w-12 rounded-full bg-water-green/20 flex items-center justify-center text-dark-green">
              <Mail className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-center text-dark-green">
              Vérifiez votre email
            </h1>
            <p className=" text-xs sm:text-sm text-center text-dark-green/80 font-medium">
              Nous avons envoyé un code de vérification à <br />
              <span className="font-semibold text-dark-green">{unverifiedEmail}</span>
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={otpCode}
                  onChange={setOtpCode}
                  disabled={isVerifying}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {verifyError && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-red-50/80 border border-red-200 text-sm text-red-700"
                >
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span className="font-medium">{verifyError}</span>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={isVerifying || otpCode.length !== 6}
              className={cn(
                "w-full h-11 rounded-xl font-semibold text-base transition-all duration-200",
                "bg-dark-green text-lime-green",
                "hover:from-dark-green hover:to-neon-green",
                "hover:shadow-lg hover:shadow-dark-green/20",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {isVerifying ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Vérification...
                </span>
              ) : (
                "Vérifier"
              )}
            </Button>

            <div className="flex flex-col items-center gap-2 text-xs sm:text-sm">
              <p className="text-dark-green/80">Vous n&apos;avez pas reçu le code ?</p>
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-semibold text-xs sm:text-sm cursor-pointer text-dark-green hover:underline disabled:opacity-50 disabled:no-underline flex items-center gap-2"
              >
                {isResending && <Loader2 className="h-3 w-3 animate-spin" />}
                Renvoyer le code
              </button>
            </div>
            
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setStep("login")}
                className=" text-xs sm:text-sm text-dark-green/80 cursor-pointer hover:text-dark-green flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour à la connexion
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full transition-all duration-300", "max-w-lg")}>
      <div className=" p-8 space-y-6">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-3xl font-bold text-center text-dark-green">
            Connexion
          </h1>
          <p className="text-xs sm:text-sm text-center text-dark-green">
            Veuillez entrer vos identifiants.
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="sm:text-sm text-xs text-dark-green">
                Email
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="Entrez votre email"
                  disabled={isLoading}
                  {...register("email")}
                  className={cn(
                    "h-12 pr-4 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] placeholder:text-xs text-xs sm:text-sm rounded-xl border transition-all duration-200",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.email
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green focus-visible:border-dark-green"
                  )}
                  aria-invalid={!!errors.email}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="sm:text-sm text-xs text-dark-green">
                Mot de passe
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Entrez votre mot de passe"
                  disabled={isLoading}
                  {...register("password")}
                  className={cn(
                    "h-12 pr-12 bg-white placeholder:text-xs text-xs sm:text-sm shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.password
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green/50 focus-visible:border-dark-green"
                  )}
                  aria-invalid={!!errors.password}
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
              {errors.password && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between pt-1">
              <Label
                htmlFor="remember"
                className="flex items-center gap-2.5 cursor-pointer text-xs font-normal text-dark-green"
              >
                <input
                  type="checkbox"
                  id="remember"
                  {...register("rememberMe")}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-all duration-200",
                    "border-water-green bg-white",
                    "peer-not-checked:hover:border-dark-green/30",
                    "peer-checked:border-dark-green peer-checked:bg-neon-green",
                    "peer-checked:[&>svg]:opacity-100 peer-checked:[&>svg]:scale-100",
                    "[&>svg]:opacity-0 [&>svg]:scale-90",
                    "peer-focus-visible:ring-2 peer-focus-visible:ring-neon-green/50 peer-focus-visible:ring-offset-1",
                    "peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
                  )}
                >
                  <Check
                    strokeWidth={3}
                    className="h-3 w-3 text-dark-green transition-all duration-200"
                  />
                </span>
                Se souvenir de moi
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs text-dark-green transition-colors hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            {error && (
              <div
                id="error-message"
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
                "w-full h-12 rounded-xl font-semibold text-base transition-all duration-200 mt-4",
                "bg-dark-green text-lime-green",
                "hover:from-dark-green hover:to-neon-green",
                "hover:shadow-lg hover:shadow-dark-green/20",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "focus-visible:ring-2 focus-visible:ring-neon-green/50 focus-visible:ring-offset-2"
              )}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Connexion en cours...
                </span>
              ) : (
                "Se connecter"
              )}
            </Button>

            <div className="text-center mt-6 text-xs sm:text-sm text-dark-green">
              Vous n&apos;avez pas de compte ?{" "}
              <Link
                href="/register"
                className="font-semibold text-xs sm:text-sm text-dark-green hover:underline"
              >
                S'inscrire
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "w-full transition-all duration-300",
            "max-w-lg"
          )}
        >
          <div className="p-8 flex justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-dark-green" />
          </div>
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
