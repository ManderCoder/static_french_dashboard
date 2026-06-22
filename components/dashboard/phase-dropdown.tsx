"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Account } from "@/types/account";
import { sanitizeAccountDropdownLabel } from "@/lib/account-dropdown-label";

type PhaseDropdownProps = {
  selectedAccount: string;
  onSelect: (value: string) => void;
  accounts: Account[];
  isLoading?: boolean;
};

export const PhaseDropdown = memo(function PhaseDropdown({
  selectedAccount,
  onSelect,
  accounts,
  isLoading = false,
}: PhaseDropdownProps) {
  const disabled = isLoading || accounts.length === 0;

  const placeholder = isLoading ? "Chargement…" : "Aucun compte";

  return (
    <Select
      value={selectedAccount}
      onValueChange={onSelect}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label="Sélectionner un compte"
        className={cn(
          "h-11 w-full min-h-[44px] cursor-pointer rounded-xl border border-dark-green/10 bg-water-green px-3 text-sm font-bold text-dark-green shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] sm:h-9 sm:min-h-0 sm:w-auto sm:min-w-35 sm:rounded-lg sm:border-0 sm:shadow-none",

          "data-placeholder:text-deep-violet/60",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="start"
        className="min-w-35 rounded-lg border-none bg-white shadow-lg"
      >
        {accounts.map((account) => (
          <SelectItem
            key={account.id}
            value={account.id}
            className={cn(
              "cursor-pointer text-sm font-medium text-dark-green",
              "focus:bg-lime-green focus:text-dark-green",
              selectedAccount === account.id && "bg-neon-green"
            )}
          >
            {sanitizeAccountDropdownLabel(account.displayLabel)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});
