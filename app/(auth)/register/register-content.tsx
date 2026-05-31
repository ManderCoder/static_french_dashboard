"use client";

import { useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, AlertCircle, Loader2, ArrowLeft, Mail } from "lucide-react";
import { toast } from "sonner";
import { useRegister } from "@/hooks/auth/useAuth";
import { useVerifyEmail } from "@/hooks/account/useVerifyEmail";
import { useResendVerification } from "@/hooks/account/useResendVerification";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  REGISTER_COUNTRIES,
  REGISTER_COUNTRY_VALUES,
} from "@/constants";

const registerSchema = z.object({
  firstName: z.string().min(1, "Le prénom est requis"),
  lastName: z.string().min(1, "Le nom est requis"),
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
  password: z
    .string()
    .min(1, "Le mot de passe est requis")
    .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  address1: z.string().min(1, "L'adresse est requise"),
  city: z.string().min(1, "La ville est requise"),
  country: z
    .string()
    .min(1, "Le pays est requis")
    .refine((v) => REGISTER_COUNTRY_VALUES.has(v), {
      message: "Veuillez sélectionner un pays dans la liste",
    }),
  postalCode: z.string().min(1, "Le code postal est requis"),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [step, setStep] = useState<"register" | "verify">("register");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: registerUser, isPending: isLoading } = useRegister();
  const { mutate: verifyEmail, isPending: isVerifying } = useVerifyEmail();
  const { mutate: resendVerification, isPending: isResending } = useResendVerification();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      address1: "",
      city: "",
      country: "",
      postalCode: "",
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    setError("");
    registerUser(data, {
      onSuccess: () => {
        toast.success("Inscription réussie, veuillez vérifier votre email");
        setRegisteredEmail(data.email);
        setStep("verify");
      },
      onError: (err) => {
        const errorMessage = err.message || "Une erreur est survenue lors de l'inscription.";
        setError(errorMessage);
        toast.error(errorMessage);
      },
    });
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setVerifyError("Le code doit contenir 6 chiffres");
      return;
    }
    setVerifyError("");
    verifyEmail(
      { email: registeredEmail, otpCode },
      {
        onSuccess: () => {
          toast.success("Email vérifié avec succès");
          const target = `/login?email=${encodeURIComponent(registeredEmail)}`;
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
      { email: registeredEmail },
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
              <span className="font-semibold text-dark-green">{registeredEmail}</span>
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
                onClick={() => setStep("register")}
                className="text-xs sm:text-sm text-dark-green/80 cursor-pointer hover:text-dark-green flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour à l&apos;inscription
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full transition-all duration-300", "max-w-2xl")}>
      <div className=" p-6 sm:p-8 space-y-5">
        <div className="flex flex-col items-center justify-center gap-1">
          <h1 className="text-3xl font-bold text-center text-dark-green">
            Inscription
          </h1>
          <p className="text-xs sm:text-sm text-center text-dark-green">
            Créez votre compte pour commencer.
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firstName" className="sm:text-sm text-xs text-dark-green">
                  Prénom
                </Label>
                <Input
                  id="firstName"
                  placeholder="Prénom"
                  disabled={isLoading}
                  {...register("firstName")}
                  className={cn(
                    "h-11 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.firstName
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green focus-visible:border-dark-green"
                  )}
                />
                {errors.firstName && (
                  <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lastName" className="sm:text-sm text-xs text-dark-green">
                  Nom
                </Label>
                <Input
                  id="lastName"
                  placeholder="Nom"
                  disabled={isLoading}
                  {...register("lastName")}
                  className={cn(
                    "h-11 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.lastName
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green focus-visible:border-dark-green"
                  )}
                />
                {errors.lastName && (
                  <p className="text-xs text-red-600 mt-1">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-email" className="sm:text-sm text-xs text-dark-green">
                Email
              </Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="Entrez votre email"
                disabled={isLoading}
                {...register("email")}
                className={cn(
                  "h-11 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                  "focus-visible:ring-0 focus-visible:ring-offset-0",
                  errors.email
                    ? "border-red-300 focus-visible:border-red-500"
                    : "border-water-green focus-visible:border-dark-green"
                )}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password" className="sm:text-sm text-xs text-dark-green">
                Mot de passe
              </Label>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Créez un mot de passe"
                  disabled={isLoading}
                  {...register("password")}
                  className={cn(
                    "h-11 pr-12 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.password
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green/50 focus-visible:border-dark-green"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-green/50 hover:text-dark-green transition-colors p-1"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address1" className="sm:text-sm text-xs text-dark-green">
                Adresse
              </Label>
              <Input
                id="address1"
                placeholder="Votre adresse"
                disabled={isLoading}
                {...register("address1")}
                className={cn(
                  "h-11 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                  "focus-visible:ring-0 focus-visible:ring-offset-0",
                  errors.address1
                    ? "border-red-300 focus-visible:border-red-500"
                    : "border-water-green focus-visible:border-dark-green"
                )}
              />
              {errors.address1 && (
                <p className="text-xs text-red-600 mt-1">{errors.address1.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="city" className="sm:text-sm text-xs text-dark-green">
                  Ville
                </Label>
                <Input
                  id="city"
                  placeholder="Ville"
                  disabled={isLoading}
                  {...register("city")}
                  className={cn(
                    "h-11 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.city
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green focus-visible:border-dark-green"
                  )}
                />
                {errors.city && (
                  <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="postalCode" className="sm:text-sm text-xs text-dark-green">
                  Code postal
                </Label>
                <Input
                  id="postalCode"
                  placeholder="Code postal"
                  disabled={isLoading}
                  {...register("postalCode")}
                  className={cn(
                    "h-11 bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] rounded-xl border transition-all duration-200 text-xs sm:text-sm placeholder:text-xs",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    errors.postalCode
                      ? "border-red-300 focus-visible:border-red-500"
                      : "border-water-green focus-visible:border-dark-green"
                  )}
                />
                {errors.postalCode && (
                  <p className="text-xs text-red-600 mt-1">{errors.postalCode.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="country" className="sm:text-sm text-xs text-dark-green">
                  Pays
                </Label>
                <Controller
                  name="country"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value || undefined}
                      onValueChange={field.onChange}
                      onOpenChange={(open) => {
                        if (!open) field.onBlur();
                      }}
                      disabled={isLoading}
                    >
                      <SelectTrigger
                        id="country"
                        ref={field.ref}
                        aria-invalid={!!errors.country}
                        className={cn(
                          "w-full min-w-0 rounded-xl border bg-white shadow-[0_4px_24px_rgba(81,0,62,0.08)] px-3 text-xs sm:text-sm text-dark-green shadow-none transition-all duration-200",
                          "data-[size=default]:!h-11",
                          "focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-dark-green",
                          "data-[placeholder]:text-dark-green/50 data-[placeholder]:text-xs [&_svg]:text-dark-green/50",
                          errors.country
                            ? "border-red-300 focus-visible:border-red-500"
                            : "border-water-green"
                        )}
                      >
                        <SelectValue placeholder="Sélectionnez un pays" />
                      </SelectTrigger>
                      <SelectContent
                        position="popper"
                        align="start"
                        className="max-h-72 rounded-xl border-water-green bg-white shadow-lg"
                      >
                        {REGISTER_COUNTRIES.map((c) => (
                          <SelectItem
                            key={c.value}
                            value={c.value}
                            className={cn(
                              "cursor-pointer text-dark-green",
                              "focus:bg-lime-green/40 focus:text-dark-green"
                            )}
                          >
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.country && (
                  <p className="text-xs text-red-600 mt-1">{errors.country.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-5 pt-1">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-red-50/80 border-2 border-red-200 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className={cn(
                "w-full h-11 rounded-xl font-semibold text-base mt-4 transition-all duration-200",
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
                  Inscription en cours...
                </span>
              ) : (
                "S'inscrire"
              )}
            </Button>

            <div className="text-center text-xs sm:text-sm text-dark-green">
              Vous avez déjà un compte ?{" "}
              <Link
                href="/login"
                className="font-semibold text-xs sm:text-sm text-dark-green hover:underline"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
