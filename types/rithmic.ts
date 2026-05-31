export interface RithmicInstrument {
  symbol: string;
  name: string;
  exchange: string;
  isActive: boolean;
  category: string;
}

export interface RithmicAccount {
  rithmicAccountId: string;
  planCode: string;
  provisioningStatus: string;
  instruments: RithmicInstrument[];
}

export interface RithmicInfoResponse {
  rithmicUsername: string;
  password: string;
  environment: string;
  isProvisioned: boolean;
  accounts: RithmicAccount[];
}

export interface MarketDataExchange {
  exchange: string;
  name: string;
  topOfBookActive: boolean;
  topOfBookExpiresAtUtc: string | null;
  topOfBookDaysRemaining: number | null;
  level2Active: boolean;
  level2ExpiresAtUtc: string | null;
  level2DaysRemaining: number | null;
  pricePerPeriodCents: number;
  canActivateLevel2: boolean;
}

export interface MarketDataResponse {
  exchanges: MarketDataExchange[];
}

export interface MarketDataCheckoutBody {
  exchanges: string[];
}

export interface MarketDataCheckoutResponse {
  orderId: string;
  purchaseUrl: string;
  exchanges: string[];
  totalAmountCents: number;
  currency: string;
  periodDays: number;
  message: string | null;
}

export interface MarketDataSimulateResponse {
  message: string;
  orderId: string;
}

export interface ActivateInstrumentBody {
  exchanges: string[];
}

export interface ActivateInstrumentResponse {
  activated: string[];
  expiresAtUtc: string;
  periodDays: number;
  effectivePeriod: string;
}
