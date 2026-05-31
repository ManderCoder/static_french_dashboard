import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { checkoutApi } from '@/services/api/checkout';
import type { CheckoutBody, CheckoutResponse } from '@/types/checkout';
import { rithmicApi } from '@/services/api/rithmic';
import type { MarketDataCheckoutBody, MarketDataCheckoutResponse } from '@/types/rithmic';
import { safeExternalUrl } from '@/lib/safe-url';

export const useCheckout = () => {
  return useMutation<CheckoutResponse, ApiError, CheckoutBody>({
    mutationKey: ['checkout'],
    mutationFn: (data: CheckoutBody) => checkoutApi.checkout(data),
  });
};

export const useMarketDataCheckout = () => {
  return useMutation<MarketDataCheckoutResponse, ApiError, MarketDataCheckoutBody>({
    mutationKey: ['market-data-checkout'],
    mutationFn: (data: MarketDataCheckoutBody) => rithmicApi.marketDataCheckout(data),
    onSuccess: (response) => {
      const safeUrl = safeExternalUrl(response.purchaseUrl);
      if (!safeUrl) {
        toast.error('Lien de paiement invalide', {
          description:
            "Le lien de paiement renvoyé est invalide. Veuillez contacter le support.",
        });
        return;
      }
      toast.success('Commande créée avec succès', {
        description: 'Votre commande LVL2 a été enregistrée.',
      });
      if (typeof window !== 'undefined') {
        window.location.assign(safeUrl);
      }
    },
    onError: (err) => {
      toast.error('Échec de la création de commande', {
        description: err.message,
      });
    },
  });
};
