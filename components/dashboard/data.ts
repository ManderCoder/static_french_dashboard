export const ACCOUNT_OPTIONS = [
  { value: "phase-1", label: "Phase 1" },
  { value: "phase-2", label: "Phase 2" },
  { value: "phase-3", label: "Phase 3" },
  { value: "phase-4", label: "Phase 4" },
] as const;

export const metricCards = [
  {
    title: "Balance finale",
    percent: 65,
    description:
      "La balance finale correspond au capital que vous devez atteindre.",
    value: "55,000 $",
  },
  {
    title: "Trading days",
    percent: 60,
    description:
      "Un jour de trading est comptabilisé seulement lorsque le montant minimum journalier requis est atteint.",
    value: "6 / 10",
  },
  {
    title: "Trailing drawdown",
    percent: 25,
    description:
      "Le trailing drawdown est une limite de perte qui monte avec tes gains pour sécuriser ton capital.",
    value: "Utilisé : 330 $",
  },
  {
    title: "Daily loss de base",
    percent: 11,
    description:
      "Le daily loss est la perte maximale autorisée sur une seule journée de trading.",
    value: "Utilisé : 200 $",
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
  { day: "Lun", pnl: 215 },
  { day: "Mar", pnl: 30 },
  { day: "Mer", pnl: -125 },
  { day: "Jeu", pnl: 185 },
  { day: "Ven", pnl: 20 },
];
