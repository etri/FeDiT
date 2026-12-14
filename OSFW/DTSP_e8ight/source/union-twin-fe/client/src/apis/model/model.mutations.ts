import { useMutation, useQueryClient } from '@tanstack/react-query';

import { modelKeys } from '@/apis/model/model.queries';
import {
  deleteModel,
  postModelData,
  postModelVersionUp,
  putIsReady,
  putModel,
} from '@/apis/model/modelApi';

import type { MutationMeta } from '@tanstack/react-query';

export function usePostModelMutation(options?: { meta?: MutationMeta }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postModelData,
    meta: options?.meta,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: modelKeys.all });
    },
  });
}

export function usePutModelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: putModel,
    meta: { silent: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: modelKeys.all });
    },
  });
}

export function useDeleteModelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteModel,
    meta: { silent: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: modelKeys.all });
    },
  });
}

export function usePostModelVersionUpMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postModelVersionUp,
    meta: { silent: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: modelKeys.all });
    },
  });
}

export function usePutModelReadyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: putIsReady,
    meta: { silent: true },
    onSuccess: (_data, dataModelId) => {
      queryClient.invalidateQueries({ queryKey: modelKeys.all });
      queryClient.invalidateQueries({
        queryKey: modelKeys.detail(dataModelId),
      });
    },
  });
}
