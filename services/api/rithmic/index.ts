import api from '../api';
import type {
  ActivateInstrumentBody,
  ActivateInstrumentResponse,
  MarketDataCheckoutBody,
  MarketDataCheckoutResponse,
  MarketDataResponse,
  MarketDataSimulateResponse,
  RithmicInfoResponse,
} from '@/types/rithmic';

export const rithmicApi = {
  getInfo: () => {
    return api.get<RithmicInfoResponse>('/api/data-feed');
  },

  getMarketData: () => {
    return api.get<MarketDataResponse>('/api/data-feed/market-data');
  },

  marketDataCheckout: (data: MarketDataCheckoutBody) => {
    return api.post<MarketDataCheckoutResponse, MarketDataCheckoutBody>(
      '/api/data-feed/market-data/checkout',
      data
    );
  },

  marketDataSimulate: (orderId: string) => {
    return api.post<MarketDataSimulateResponse>(
      `/api/data-feed/market-data/simulate/${orderId}`
    );
  },

  activateInstrument: (data: ActivateInstrumentBody) => {
    return api.post<ActivateInstrumentResponse, ActivateInstrumentBody>(
      '/api/data-feed/market-data/top-of-book/activate',
      data
    );
  },
};
