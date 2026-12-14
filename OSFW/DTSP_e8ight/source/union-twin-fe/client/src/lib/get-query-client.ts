import { toast } from '@e8ight/ui/components/ui/sonner';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  defaultShouldDehydrateQuery,
  isServer,
} from '@tanstack/react-query';

import {
  getErrorMessage,
  getErrorStatus,
  isNetworkError,
} from '@/lib/api-error';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: { silent?: boolean; errorMessage?: string };
  }
}

const NETWORK_ERROR_MESSAGE =
  '서버에 연결하지 못했습니다. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.';

function showErrorToast(message: string, error: unknown) {
  const network = isNetworkError(error);
  toast.error(network ? NETWORK_ERROR_MESSAGE : message, {
    id: network ? 'network-error' : undefined,
    duration: Infinity,
    closeButton: true,
  });
}

function isRetryable(error: unknown) {
  const status = getErrorStatus(error);
  return status === undefined || status >= 500;
}

function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.state.data === undefined) {
          return;
        }
        showErrorToast(
          `최신 데이터를 불러오지 못해 이전 데이터를 표시하고 있습니다. ${getErrorMessage(error) ?? ''}`.trim(),
          error,
        );
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.silent) {
          return;
        }
        showErrorToast(
          mutation.meta?.errorMessage ??
            getErrorMessage(error) ??
            '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
          error,
        );
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) => failureCount < 1 && isRetryable(error),
        refetchOnWindowFocus: false,
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === 'pending',
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
  if (isServer) {
    return makeQueryClient();
  }
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}
