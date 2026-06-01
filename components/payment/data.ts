import type { ChartConfig } from "@/components/ui/chart";

export type PayoutPerfUiRange = "1M" | "3M" | "1an";

export type PerfRange = PayoutPerfUiRange;

export interface AccountInfo {
  withdrawn: number;
  withdrawable: number;
  capital: number;
}

export interface HistoriqueRow {
  id: number;
  date: string;
  compte: string;
  montant: string;
  percent: number;
  statut: "Approved" | "Pending" | "Rejected";
}

export const ACCOUNTS = [
  { value: "85720", label: "Primary Account - 85720" },
  { value: "85721", label: "Secondary Account - 85721" },
  { value: "85722", label: "Tertiary Account - 85722" },
] as const;

export const ACCOUNT_INFO_MAP = new Map<string, AccountInfo>([
  ["85720", { withdrawn: 6210, withdrawable: 7850, capital: 7850 }],
  ["85721", { withdrawn: 3200, withdrawable: 4500, capital: 4500 }],
  ["85722", { withdrawn: 800, withdrawable: 2100, capital: 2100 }],
]);

export const PERFORMANCE_DATA: Record<
  PerfRange,
  { month: string; actuel: number; precedent: number }[]
> = {
  "1M": [
    { month: "S1", actuel: 8200, precedent: 7100 },
    { month: "S2", actuel: 9100, precedent: 7800 },
    { month: "S3", actuel: 9800, precedent: 8200 },
    { month: "S4", actuel: 10200, precedent: 8600 },
  ],
  "3M": [
    { month: "AUG", actuel: 2500, precedent: 2000 },
    { month: "SEPT", actuel: 4500, precedent: 4000 },
    { month: "OCT", actuel: 12500, precedent: 8000 },
    { month: "NOV", actuel: 11000, precedent: 9000 },
  ],
  "1an": [
    { month: "JAN", actuel: 2100, precedent: 1800 },
    { month: "FEB", actuel: 3200, precedent: 2600 },
    { month: "MAR", actuel: 4100, precedent: 3400 },
    { month: "APR", actuel: 3800, precedent: 3600 },
    { month: "MAY", actuel: 5200, precedent: 4500 },
    { month: "JUN", actuel: 6100, precedent: 5400 },
    { month: "JUL", actuel: 7800, precedent: 6200 },
    { month: "AUG", actuel: 9200, precedent: 7500 },
    { month: "SEP", actuel: 10100, precedent: 8200 },
    { month: "OCT", actuel: 11800, precedent: 9100 },
    { month: "NOV", actuel: 11200, precedent: 9400 },
    { month: "DEC", actuel: 12400, precedent: 9800 },
  ],
};

export const PERFORMANCE_CHART_CONFIG = {
  actuel: { label: "Withdrawable PnL", color: "var(--color-dark-green, #25440c)" },
} satisfies ChartConfig;

export const HISTORIQUE_DATA: HistoriqueRow[] = [
  { id: 1, date: "2023-10-26", compte: "TWF_B4556D8", montant: "€5,000.00", percent: 67, statut: "Approved" },
  { id: 2, date: "2024-09-15", compte: "TWF_B4556D8", montant: "€2,500.00", percent: 100, statut: "Pending" },
  { id: 3, date: "2024-08-02", compte: "TWF_XVC21BG", montant: "€1,000.00", percent: 50, statut: "Rejected" },
  { id: 4, date: "2021-07-21", compte: "TWF_B4556D8", montant: "€3,200.00", percent: 80, statut: "Approved" },
  { id: 5, date: "2023-06-18", compte: "TWF_XVC21BG", montant: "€1,500.00", percent: 75, statut: "Approved" },
  { id: 6, date: "2024-03-10", compte: "TWF_DD77801", montant: "€2,800.00", percent: 70, statut: "Approved" },
  { id: 7, date: "2022-11-05", compte: "TWF_DD77801", montant: "€1,200.00", percent: 60, statut: "Approved" },
];

export function fmt(n: number) {
  return n.toLocaleString("fr-FR") + " $";
}

export type HistoRange = "1an" | "2ans" | "Tout";

export interface PayoutByMonth {
  month: string;
  TWF_B4556D8: number;
  TWF_XVC21BG: number;
  TWF_DD77801: number;
}

export const PAYOUT_ACCOUNTS = [
  { key: "TWF_B4556D8" as const, color: "var(--color-dark-green, #25440c)" },
  { key: "TWF_XVC21BG" as const, color: "var(--color-neon-green, #b9ff99)" },
  { key: "TWF_DD77801" as const, color: "var(--color-lime-green, #ddffb7)" },
] as const;

export const PAYOUT_HISTORY_DATA: Record<HistoRange, PayoutByMonth[]> = {
  "1an": [
    { month: "Apr25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Jun25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Aug25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Oct25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Dec25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Feb26", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Apr26", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
  ],
  "2ans": [
    { month: "Apr24", TWF_B4556D8: 200, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Jun24", TWF_B4556D8: 350, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Aug24", TWF_B4556D8: 1000, TWF_XVC21BG: 200, TWF_DD77801: 500 },
    { month: "Oct24", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Dec24", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Feb25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Apr25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Jun25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Aug25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Oct25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Dec25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Feb26", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Apr26", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
  ],
  Tout: [
    { month: "Apr24", TWF_B4556D8: 200, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Jun24", TWF_B4556D8: 350, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Aug24", TWF_B4556D8: 1000, TWF_XVC21BG: 200, TWF_DD77801: 500 },
    { month: "Oct24", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Dec24", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Feb25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Apr25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Jun25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Aug25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Oct25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Dec25", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Feb26", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
    { month: "Apr26", TWF_B4556D8: 0, TWF_XVC21BG: 0, TWF_DD77801: 0 },
  ],
};

export const ACCOUNT_DISTRIBUTION = [
  { name: "TWF_B4556D8", value: 8200, percent: 60, color: "#25440c" },
  { name: "TWF_XVC21BG", value: 1500, percent: 11, color: "#b9ff99" },
  { name: "TWF_DD77801", value: 4000, percent: 29, color: "#ddffb7" },
];
