"use client";

import React, { useLayoutEffect, useState } from "react";
import { toast } from "sonner";
import {
  User,
  Shield,
  Wallet,
  Eye,
  EyeOff,
  Lock,
  Save,
  CheckCircle2,
  XCircle,
  KeyRound,
  AtSign,
  AlertCircle,
  RefreshCw,
  FileText,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetUser } from "@/hooks/auth/useAuth";
import { useUpdateProfile } from "@/hooks/profile/useUpdateProfile";
import type { AuthMeUser } from "@/types/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { useUpdateEmail } from "@/hooks/profile/useUpdateEmail";
import { useUpdatePassword } from "@/hooks/profile/useUpdatePassword";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HistoriquePaiements } from "@/components/payment/historique-paiements";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REGISTER_COUNTRIES } from "@/constants";
import { normalizeToRegisterCountry } from "@/lib/register-countries";
import { useGetDocument } from "@/hooks/profile/useGetDocument";
import { useDownloadDocument } from "@/hooks/profile/useDownloadDocument";

type Tab = "info" | "security" | "paymentHistory" | "documents";

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-bold tracking-wider text-dark-green mb-2">
      {children}
    </label>
  );
}

function TextInput({
  placeholder,
  defaultValue,
  value,
  onChange,
  readOnly,
  disabled,
  type = "text",
  icon,
}: {
  placeholder?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  readOnly?: boolean;
  disabled?: boolean;
  type?: string;
  icon?: React.ReactNode;
}) {
  const controlled = value !== undefined;
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-green/30">
          {icon}
        </span>
      )}
      <input
        type={type}
        {...(controlled
          ? { value, onChange }
          : { defaultValue, onChange })}
        readOnly={readOnly}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-xl border border-gray-200 bg-[#f8faf7] text-sm font-medium text-dark-green",
          "placeholder:text-dark-green/25 outline-none py-3",
          icon ? "pl-10 pr-4" : "px-4",
          "focus:border-dark-green/40 focus:bg-white focus:ring-2 focus:ring-dark-green/10 transition-all duration-200",
          (readOnly || disabled) &&
            "cursor-not-allowed bg-gray-50/90 text-dark-green/75 focus:border-gray-200 focus:bg-gray-50/90 focus:ring-0"
        )}
      />
    </div>
  );
}

function PasswordInput({
  placeholder,
  value,
  onChange,
}: {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const [show, setShow] = useState(false);
  const controlled = value !== undefined;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-green/30">
        <KeyRound className="h-4 w-4" />
      </span>
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        {...(controlled ? { value: value ?? "", onChange } : {})}
        className={cn(
          "w-full rounded-xl border border-gray-200 bg-[#f8faf7] py-3 pl-10 pr-11",
          "text-sm font-medium text-dark-green placeholder:text-dark-green/25 outline-none",
          "focus:border-dark-green/40 focus:bg-white focus:ring-2 focus:ring-dark-green/10 transition-all duration-200"
        )}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-green/30 hover:text-dark-green transition-colors duration-150"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function SectionHeader({
  icon,
  iconBg,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  iconBg?: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:gap-4">
      <div
        className={cn(
          "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl shadow-sm",
          iconBg ?? "bg-water-green"
        )}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-black tracking-tight text-dark-green sm:text-xl">{title}</h3>
        <p className="mt-0.5 text-xs font-medium leading-snug text-dark-green/80">{subtitle}</p>
      </div>
    </div>
  );
}

function SubHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4 min-w-0">
      <h4 className="text-base font-bold tracking-tight text-dark-green">{title}</h4>
      {subtitle && (
        <p className="mt-0.5 text-xs font-medium leading-relaxed text-dark-green/80">{subtitle}</p>
      )}
    </div>
  );
}

function Divider() {
  return <div className="my-6 h-px w-full bg-gray-100 sm:my-7" />;
}

function ProfileFieldSkeleton({ fullRow = false }: { fullRow?: boolean }) {
  return (
    <div className={cn("min-w-0", fullRow && "sm:col-span-2")}>
      <Skeleton className="mb-2 h-3 w-20 rounded-md bg-dark-green/10" aria-hidden />
      <Skeleton className="h-[46px] w-full rounded-xl bg-dark-green/8" aria-hidden />
    </div>
  );
}

function PersonalInfoFormSkeleton() {
  return (
    <div className="mt-6 animate-in fade-in-0 duration-200" aria-busy aria-label="Chargement du profil">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <ProfileFieldSkeleton />
        <ProfileFieldSkeleton />
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-28 rounded-md bg-dark-green/10" aria-hidden />
        <Skeleton className="h-[46px] w-full rounded-xl bg-dark-green/8" aria-hidden />
        <Skeleton className="h-3 w-full max-w-md rounded-md bg-dark-green/[0.06]" aria-hidden />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <ProfileFieldSkeleton fullRow />
        <ProfileFieldSkeleton />
        <ProfileFieldSkeleton />
        <ProfileFieldSkeleton />
      </div>
      <div className="mt-8 flex justify-end border-t border-gray-100 pt-6">
        <Skeleton className="h-11 w-[220px] rounded-2xl bg-dark-green/10" aria-hidden />
      </div>
    </div>
  );
}

function PersonalInfoError({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <div
      className="mt-6 flex flex-col items-center justify-center gap-4 rounded-xl bg-pale-violet/50 px-5 py-8 text-center shadow-sm"
      role="alert"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-deep-violet text-white">
        <AlertCircle className="h-6 w-6" aria-hidden />
      </span>
      <div className="max-w-md space-y-2">
        <p className="text-sm font-black tracking-tight text-deep">Impossible de charger votre profil</p>
        <p className="text-xs font-medium leading-relaxed text-deep-violet">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-deep-violet px-4 py-2.5 text-xs font-bold text-deep-violet shadow-sm transition-colors",
          "hover:bg-[#f8faf7] focus:outline-none focus:ring-2 focus:ring-dark-green/25 focus:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50"
        )}
      >
        <RefreshCw className={cn("h-3.5 w-3.5", isRetrying && "animate-spin")} aria-hidden />
        Réessayer
      </button>
    </div>
  );
}

function PersonalInfoForm({ user }: { user: AuthMeUser }) {
  const updateProfile = useUpdateProfile();
  const updateEmail = useUpdateEmail();
  const [firstName, setFirstName] = useState(() => user.firstName ?? "");
  const [lastName, setLastName] = useState(() => user.lastName ?? "");
  const [address1, setAddress1] = useState(() => user.address1 ?? "");
  const [city, setCity] = useState(() => user.city ?? "");
  const [country, setCountry] = useState(() =>
    normalizeToRegisterCountry(user.country)
  );
  const [postalCode, setPostalCode] = useState(() => user.postalCode ?? "");

  useLayoutEffect(() => {
    setCountry(normalizeToRegisterCountry(user.country));
  }, [user.country]);
  const [email, setEmail] = useState(() => user.email ?? "");
  const [emailConfirmOpen, setEmailConfirmOpen] = useState(false);
  const [pendingNewEmail, setPendingNewEmail] = useState("");
  const [currentPasswordForEmail, setCurrentPasswordForEmail] = useState("");

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      address1: address1.trim(),
      city: city.trim(),
      country: country.trim(),
      postalCode: postalCode.trim(),
    });
  };

  const handleSubmitEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (trimmed === (user.email ?? "").trim()) return;
    setPendingNewEmail(trimmed);
    setCurrentPasswordForEmail("");
    setEmailConfirmOpen(true);
  };

  const handleConfirmEmailChange = () => {
    const pwd = currentPasswordForEmail.trim();
    if (!pwd || !pendingNewEmail) return;
    updateEmail.mutate(
      { newEmail: pendingNewEmail, currentPassword: pwd },
      {
        onSuccess: () => {
          setEmailConfirmOpen(false);
          setCurrentPasswordForEmail("");
          setPendingNewEmail("");
        },
      }
    );
  };

  const emailUnchanged = email.trim() === (user.email ?? "").trim();

  return (
    <>
      <form onSubmit={handleSubmitProfile}>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel>Prénom</FieldLabel>
            <TextInput
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Votre prénom"
            />
          </div>
          <div>
            <FieldLabel>Nom</FieldLabel>
            <TextInput
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Votre nom"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FieldLabel>Adresse</FieldLabel>
            <TextInput
              value={address1}
              onChange={(e) => setAddress1(e.target.value)}
              placeholder="Rue et numéro"
            />
          </div>
          <div>
            <FieldLabel>Ville</FieldLabel>
            <TextInput value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ville" />
          </div>
          <div>
            <FieldLabel>Pays</FieldLabel>
            <Select
              value={country || undefined}
              onValueChange={setCountry}
              disabled={updateProfile.isPending}
            >
              <SelectTrigger
                className={cn(
                  "w-full min-w-0 rounded-xl border border-gray-200 bg-[#f8faf7]",
                  "data-[size=default]:!h-auto data-[size=default]:min-h-0 py-3 px-4 text-sm font-medium text-dark-green shadow-none",
                  "outline-none transition-all duration-200",
                  "focus:ring-2 focus:ring-dark-green/10 focus:border-dark-green/40 focus:bg-white",
                  "disabled:cursor-not-allowed disabled:opacity-75",
                  "data-[placeholder]:text-dark-green/25 [&_svg]:text-dark-green/35"
                )}
              >
                <SelectValue placeholder="Sélectionnez un pays" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                align="start"
                className="max-h-72 rounded-xl border border-gray-200 bg-white shadow-lg"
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
          </div>
          <div>
            <FieldLabel>Code postal</FieldLabel>
            <TextInput
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="Code postal"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
          <button
            type="submit"
            disabled={updateProfile.isPending}
            className={cn(
              "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-bold tracking-wide shadow-md transition-all duration-200 sm:w-auto sm:px-7 sm:hover:-translate-y-0.5 sm:active:translate-y-0",
              "bg-dark-green text-lime-green hover:bg-[#1b3b1a] hover:shadow-lg",
              "disabled:pointer-events-none disabled:opacity-60 sm:disabled:hover:translate-y-0"
            )}
          >
            <Save className="h-4 w-4" />
            {updateProfile.isPending ? "Enregistrement…" : "Enregistrer les modifications"}
          </button>
        </div>
      </form>

      <Divider />

      <form className="mt-7 w-full" onSubmit={handleSubmitEmail}>
        <div className="max-w-xl">
          <FieldLabel>Adresse e-mail</FieldLabel>
          <TextInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            icon={<AtSign className="h-4 w-4" />}
          />
          
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
          <button
            type="submit"
            disabled={updateEmail.isPending || emailUnchanged || !email.trim()}
            className={cn(
              "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-bold tracking-wide shadow-md transition-all duration-200 sm:w-auto sm:px-7 sm:hover:-translate-y-0.5 sm:active:translate-y-0",
              "bg-dark-green text-lime-green hover:bg-[#1b3b1a] hover:shadow-lg",
              "disabled:pointer-events-none disabled:opacity-60 sm:disabled:hover:translate-y-0"
            )}
          >
            <Save className="h-4 w-4" />
            {"Enregistrer l'email"}
          </button>
        </div>
      </form>

      <Dialog
        open={emailConfirmOpen}
        onOpenChange={(open) => {
          setEmailConfirmOpen(open);
          if (!open) {
            setCurrentPasswordForEmail("");
            setPendingNewEmail("");
          }
        }}
      >
        <DialogContent className="max-h-[min(90dvh,620px)] w-[calc(100%-2rem)] max-w-[440px] gap-0 overflow-y-auto border border-gray-100 p-0 sm:max-h-none sm:w-full">
          <DialogHeader className="px-4 pb-2 pt-6 text-left sm:px-7 sm:pt-8">
            <DialogTitle>Confirmer le changement d&apos;e-mail</DialogTitle>
            <DialogDescription>
              <span className="text-dark-green/80">
              Saisissez votre mot de passe actuel pour confirmer la nouvelle adresse{" "}

              </span>
              <span className="font-semibold text-dark-green">{pendingNewEmail}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="border-t border-gray-100 px-4 py-5 sm:px-7">
            <FieldLabel>Mot de passe actuel</FieldLabel>
            <PasswordInput
              placeholder="Votre mot de passe"
              value={currentPasswordForEmail}
              onChange={(e) => setCurrentPasswordForEmail(e.target.value)}
            />
          </div>
          <DialogFooter className="flex flex-col-reverse gap-3 border-t border-gray-100 px-4 py-5 sm:flex-row sm:justify-end sm:gap-2 sm:px-7">
            <button
              type="button"
              onClick={() => setEmailConfirmOpen(false)}
              disabled={updateEmail.isPending}
              className={cn(
                "w-full rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-dark-green sm:w-auto sm:py-2.5",
                "transition-colors hover:bg-gray-50",
                "disabled:pointer-events-none disabled:opacity-50"
              )}
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirmEmailChange}
              disabled={
                updateEmail.isPending || !currentPasswordForEmail.trim()
              }
              className={cn(
                "w-full rounded-xl px-6 py-3 text-sm font-bold tracking-wide shadow-md transition-all sm:w-auto sm:py-2.5",
                "bg-dark-green text-neon-green hover:bg-[#1b3b1a]",
                "disabled:pointer-events-none disabled:opacity-50"
              )}
            >
              {updateEmail.isPending ? "Envoi…" : "Confirmer"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PersonalInfoTab() {
  const { data, dataUpdatedAt, isError, error, refetch, isPending, isFetching } = useGetUser();
  const showSkeleton = isPending && !data;
  const isRetrying = isFetching && isError;

  return (
    <div>
      <SectionHeader
        icon={<User className="h-5 w-5 text-dark-green" />}
        iconBg="bg-water-green"
        title="Informations personnelles"
        subtitle="Gérez vos informations personnelles et vos coordonnées."
      />

      {showSkeleton && <PersonalInfoFormSkeleton />}

      {isError && (
        <PersonalInfoError
          message={error?.message ?? "Une erreur est survenue."}
          onRetry={() => refetch()}
          isRetrying={isRetrying}
        />
      )}

      {data?.user && <PersonalInfoForm key={dataUpdatedAt} user={data.user} />}
    </div>
  );
}

function SecurityTab() {
  const [twoFAEnabled, setTwoFAEnabled] = useState(true);
  const updatePassword = useUpdatePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const current = currentPassword.trim();
    const next = newPassword.trim();
    const confirm = confirmPassword.trim();
    if (!current || !next || !confirm) return;
    if (next !== confirm) {
      toast.error('Les mots de passe ne correspondent pas', {
        description: 'Vérifiez la confirmation du nouveau mot de passe.',
      });
      return;
    }
    updatePassword.mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
      }
    );
  };

  const passwordSubmitDisabled =
    updatePassword.isPending ||
    !currentPassword.trim() ||
    !newPassword.trim() ||
    !confirmPassword.trim();

  return (
    <div>
      <SectionHeader
        icon={<Shield className="h-5 w-5 text-dark-green" />}
        iconBg="bg-water-green"
        title="Sécurité"
        subtitle="Gérez la sécurité de votre compte et votre mot de passe."
      />

      <div className="mt-6">
        <SubHeading
          title="Authentification à deux facteurs (2FA)"
          subtitle="Ajoutez une couche de sécurité supplémentaire à votre compte pour protéger vos données."
        />

        <div
          className={cn(
            "flex flex-col gap-4 rounded-2xl border px-4 py-4 transition-all duration-300 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5",
            twoFAEnabled
              ? "border-neon-green/40 bg-neon-green/5"
              : "border-gray-200 bg-[#f8faf7]"
          )}
        >
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <div
              className={cn(
                "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-colors duration-300",
                twoFAEnabled ? "bg-neon-green/20 text-dark-green" : "bg-gray-100 text-dark-green/50"
              )}
            >
              <Lock className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-dark-green">Statut actuel</span>
                {twoFAEnabled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neon-green/30 px-2.5 py-0.5 text-[11px] font-medium text-dark-green">
                    <CheckCircle2 className="h-3 w-3" />
                    Activé
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-pale-violet px-2.5 py-0.5 text-[11px] font-medium text-deep-violet">
                    <XCircle className="h-3 w-3" />
                    Désactivé
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-dark-green/80">
                Dernière vérification : Aujourd&apos;hui à 14:30
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTwoFAEnabled((v) => !v)}
            className={cn(
              "w-full flex-shrink-0 rounded-xl border px-4 py-3 text-xs font-bold transition-all duration-200 sm:w-auto sm:py-2",
              twoFAEnabled
                ? " border-gray-200 text-deep-violet hover:bg-pale-violet"
                : "border-dark-green/25 text-dark-green hover:border-transparent hover:bg-dark-green hover:text-neon-green"
            )}
          >
            {twoFAEnabled ? "Désactiver" : "Activer"}
          </button>
        </div>
      </div>

      <Divider />

      <form onSubmit={handleSubmitPassword}>
        <div>
          <SubHeading
            title="Changer le mot de passe"
            subtitle="Assurez-vous d'utiliser un mot de passe fort et unique."
          />

          <div className="flex flex-col gap-4">
            <div>
              <FieldLabel>Mot de passe actuel</FieldLabel>
              <PasswordInput
                placeholder="Entrez votre mot de passe actuel"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>Nouveau mot de passe</FieldLabel>
                <PasswordInput
                  placeholder="Nouveau mot de passe"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Confirmer le nouveau mot de passe</FieldLabel>
                <PasswordInput
                  placeholder="Confirmer le mot de passe"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-lime-green/60 bg-water-green px-4 py-4 sm:flex-row sm:items-start sm:gap-3 sm:px-5">
              <Shield className="h-4 w-4 shrink-0 text-dark-green/80 sm:mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-black text-dark-green mb-2">
                  Recommandations de sécurité
                </p>
                <ul className="flex flex-col gap-1.5">
                  {[
                    "Au moins 8 caractères",
                    "Mélange de lettres majuscules et minuscules",
                    "Au moins un chiffre et un caractère spécial",
                  ].map((tip) => (
                    <li
                      key={tip}
                      className="flex items-center gap-2 text-xs font-medium text-dark-green/80"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-dark-green/40 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
          <button
            type="submit"
            disabled={passwordSubmitDisabled}
            className={cn(
              "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-5 py-3 text-center text-sm font-bold tracking-wide shadow-md transition-all duration-200 sm:w-auto sm:px-7 sm:hover:-translate-y-0.5 sm:active:translate-y-0",
              "bg-dark-green text-lime-green hover:bg-[#1b3b1a] hover:shadow-lg",
              "disabled:pointer-events-none disabled:opacity-60 sm:disabled:hover:translate-y-0"
            )}
          >
            <Save className="h-4 w-4" />
            {updatePassword.isPending ? "Mise à jour…" : "Mettre à jour le mot de passe"}
          </button>
        </div>
      </form>
    </div>
  );
}

function PaymentHistoryTab() {
  return <HistoriquePaiements />;
}

function DocumentsTab() {
  const { data: documents, isPending, isError, error, refetch } = useGetDocument();
  const downloadMutation = useDownloadDocument();
  const isRetrying = isError;

  return (
    <div>
      <SectionHeader
        icon={<FileText className="h-5 w-5 text-dark-green" />}
        iconBg="bg-water-green"
        title="Documents"
        subtitle="Consultez et téléchargez vos documents (contrats, certificats, etc.)."
      />

      {isPending && (
        <div className="mt-6 flex flex-col gap-4">
          <Skeleton className="h-[72px] w-full rounded-2xl bg-dark-green/8" aria-hidden />
          <Skeleton className="h-[72px] w-full rounded-2xl bg-dark-green/8" aria-hidden />
        </div>
      )}

      {isError && (
        <PersonalInfoError
          message={(error as Error)?.message ?? "Une erreur est survenue lors du chargement des documents."}
          onRetry={() => refetch()}
          isRetrying={isRetrying}
        />
      )}

      {documents && documents.length === 0 && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200  py-12 text-center">
          <FileText className="mb-3 h-8 w-8 text-dark-green/20" />
          <h4 className="text-sm font-bold text-dark-green">Aucun document</h4>
          <p className="mt-1 text-xs font-medium text-dark-green/60">
            Vous n&apos;avez pas encore de documents disponibles.
          </p>
        </div>
      )}

      {documents && documents.length > 0 && (
        <div className="mt-6 flex flex-col gap-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-2xl border border-dark-green/20  p-4 transition-all hover:border-dark-green/20 hover:bg-white hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                {/* <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-water-green text-dark-green">
                  <FileText className="h-5 w-5" />
                </div> */}
                <div>
                  <h4 className="text-sm font-bold text-dark-green">{doc.name}</h4>
                  <div className="mt-0.5 flex items-center gap-2 text-xs font-medium text-dark-green/60">
                    <span>{doc.originalFileName}</span>
                    <span className="h-1 w-1 rounded-full bg-dark-green/20" />
                    <span>{new Date(doc.uploadedAtUtc).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => downloadMutation.mutate({ id: doc.id, filename: doc.originalFileName })}
                disabled={downloadMutation.isPending && downloadMutation.variables?.id === doc.id}
                className={cn(
                  "flex h-9 w-9 items-center cursor-pointer justify-center rounded-xl border border-gray-200 text-dark-green transition-colors hover:bg-water-green",
                  "disabled:pointer-events-none disabled:opacity-50"
                )}
                title="Télécharger"
              >
                {downloadMutation.isPending && downloadMutation.variables?.id === doc.id ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "info", label: "Informations personnelles", icon: <User className="h-4 w-4" /> },
  { key: "security", label: "Sécurité", icon: <Shield className="h-4 w-4" /> },
  {
    key: "paymentHistory",
    label: "Historique des paiements",
    icon: <Wallet className="h-4 w-4" />,
  },
  {
    key: "documents",
    label: "Documents",
    icon: <FileText className="h-4 w-4" />,
  },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("info");

  return (
    <div className="space-y-4 pb-4 sm:space-y-6 sm:pb-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-black tracking-tight text-dark-green sm:text-3xl">
          Paramètres du compte
        </h1>
        <p className="mt-1 max-w-prose text-xs font-medium leading-relaxed text-dark-green/80 sm:text-sm">
          Gérez vos informations personnelles, votre sécurité et consultez l&apos;historique de vos
          paiements.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Sections des paramètres"
        className="flex min-h-12 items-center gap-0.5 rounded-2xl bg-white p-1 shadow-[0_2px_16px_rgb(0,0,0,0.05)] sm:min-h-0 sm:gap-1 sm:p-1.5"
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.key}
            title={tab.label}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-2.5 py-3 text-sm font-bold transition-all duration-200 sm:min-h-0 sm:px-4 sm:py-2.5",
              activeTab === tab.key
                ? "bg-dark-green text-lime-green shadow-md"
                : "text-dark-green/80 hover:bg-gray-50 hover:text-dark-green"
            )}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:rounded-3xl sm:p-8">
        {activeTab === "info" && <PersonalInfoTab />}
        {activeTab === "security" && <SecurityTab />}
        {activeTab === "paymentHistory" && <PaymentHistoryTab />}
        {activeTab === "documents" && <DocumentsTab />}
      </div>
    </div>
  );
}
