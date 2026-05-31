import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { rithmicApi } from '@/services/api/rithmic';
import type { MarketDataSimulateResponse } from '@/types/rithmic';

export const useSimulate = () => {
  const queryClient = useQueryClient();

  return useMutation<MarketDataSimulateResponse, ApiError, string>({
    mutationKey: ['market-data-simulate'],
    mutationFn: (orderId: string) => rithmicApi.marketDataSimulate(orderId),
    onSuccess: (data) => {
      toast.success('LVL2 activé avec succès', {
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ['market-data'] });
      queryClient.invalidateQueries({ queryKey: ['rithmic-info'] });
    },
    onError: (err) => {
      toast.error("Échec de l'activation du LVL2", {
        description: err.message,
      });
    },
  });
};
