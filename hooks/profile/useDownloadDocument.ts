import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { profileApi } from '@/services/api/profile';

export const useDownloadDocument = () => {
  return useMutation<Blob, ApiError, { id: string; filename: string }>({
    mutationFn: ({ id }) => profileApi.downloadDocument(id),
    onSuccess: (blob, { filename }) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    },
    onError: (err) => {
      toast.error('Échec du téléchargement', {
        description: err.message,
      });
    },
  });
};
