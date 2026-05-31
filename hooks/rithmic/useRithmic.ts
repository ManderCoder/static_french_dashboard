import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { rithmicApi } from '@/services/api/rithmic';
import type {
  ActivateInstrumentBody,
  ActivateInstrumentResponse,
  MarketDataResponse,
  RithmicInfoResponse,
} from '@/types/rithmic';

export const useRithmic = () => {
  return useQuery<RithmicInfoResponse>({
    queryKey: ['rithmic-info'],
    queryFn: () => rithmicApi.getInfo(),
  });
};

export const useMarketData = () => {
  return useQuery<MarketDataResponse>({
    queryKey: ['market-data'],
    queryFn: () => rithmicApi.getMarketData(),
  });
};

export const useActivateInstrument = () => {
  const queryClient = useQueryClient();

  return useMutation<ActivateInstrumentResponse, ApiError, ActivateInstrumentBody>({
    mutationKey: ['market-data-activate-instrument'],
    mutationFn: (data: ActivateInstrumentBody) => rithmicApi.activateInstrument(data),
    onSuccess: (data) => {
      const list = data.activated.join(', ');
      toast.success('Top of Book activé', {
        description:
          list.length > 0
            ? `${list} — valide jusqu’au ${new Date(data.expiresAtUtc).toLocaleString()}`
            : undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['market-data'] });
    },
    onError: (err) => {
      toast.error("Échec de l'activation du Top of Book", {
        description: err.message,
      });
    },
  });
};
