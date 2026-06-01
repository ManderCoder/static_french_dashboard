export const ACCOUNT_OPTIONS = [
  { value: "phase-1", label: "Phase 1" },
  { value: "phase-2", label: "Phase 2" },
  { value: "phase-3", label: "Phase 3" },
  { value: "phase-4", label: "Phase 4" },
] as const;

export const metricCards = [
  {
    title: "Final balance",
    percent: 65,
    description:
      "The final balance is the capital you need to reach.",
    value: "$55,000",
  },
  {
    title: "Trading days",
    percent: 60,
    description:
      "A trading day is only counted when the required minimum daily amount is reached.",
    value: "6 / 10",
  },
  {
    title: "Trailing drawdown",
    percent: 25,
    description:
      "The trailing drawdown is a loss limit that rises with your gains to secure your capital.",
    value: "Used: $330",
  },
  {
    title: "Base daily loss",
    percent: 11,
    description:
      "The daily loss is the maximum loss allowed on a single trading day.",
    value: "Used: $200",
  },
];

export const tradesListData = [
  {
    actif: "ES",
    date: "12/02/2026",
    heure: "18:10:25",
    qte: 1,
    entry: "25000.00",
    exit: "25010.00",
    side: "LONG",
    pnl: -111,
  },
  {
    actif: "ES",
    date: "12/02/2026",
    heure: "18:11:25",
    qte: 2,
    entry: "25002.50",
    exit: "25012.00",
    side: "SHORT",
    pnl: 188,
  },
  {
    actif: "NQ",
    date: "12/02/2026",
    heure: "18:12:25",
    qte: 3,
    entry: "25005.00",
    exit: "25014.00",
    side: "LONG",
    pnl: -134,
  },
  {
    actif: "ES",
    date: "12/02/2026",
    heure: "18:13:25",
    qte: 4,
    entry: "25007.50",
    exit: "25018.00",
    side: "LONG",
    pnl: 149,
  },
  {
    actif: "ES",
    date: "12/02/2026",
    heure: "18:14:25",
    qte: 5,
    entry: "25010.00",
    exit: "25018.00",
    side: "SHORT",
    pnl: 197,
  },
  {
    actif: "NQ",
    date: "12/02/2026",
    heure: "18:15:25",
    qte: 1,
    entry: "25012.50",
    exit: "25020.00",
    side: "LONG",
    pnl: 189,
  },
  {
    actif: "ES",
    date: "12/02/2026",
    heure: "18:16:25",
    qte: 2,
    entry: "25015.00",
    exit: "25022.00",
    side: "LONG",
    pnl: 6,
  },
  {
    actif: "ES",
    date: "12/02/2026",
    heure: "18:17:25",
    qte: 3,
    entry: "25017.50",
    exit: "25024.00",
    side: "LONG",
    pnl: 125,
  },
];

export const assetPnlData = [
  { asset: "DAX", pnl: 50 },
  { asset: "SP", pnl: -20 },
  { asset: "NY", pnl: 200 },
  { asset: "NG", pnl: -1000 },
  { asset: "ES", pnl: 1400 },
];

export const dailyAvgPnlData = [
  { day: "Mon", pnl: 215 },
  { day: "Tue", pnl: 30 },
  { day: "Wed", pnl: -125 },
  { day: "Thu", pnl: 185 },
  { day: "Fri", pnl: 20 },
];
