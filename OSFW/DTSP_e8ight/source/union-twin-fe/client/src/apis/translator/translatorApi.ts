import { bffClient } from '@/apis/client';
import { NDXPRO_API } from '@/apis/config';

import type {
  TranslatorCompileRequest,
  TranslatorCompileResponse,
  TranslatorControlRequest,
  TranslatorCreateRequest,
  TranslatorUpdateRequest,
  TranslatorsRequestParams,
  TranslatorTestRequest,
  TranslatorTestResponse,
  TranslatorType,
} from '@/apis/translator/translator.types';
import type { LogResponse, PaginatedResponse } from '@/types/common';

export const postTranslatorCompile = async (
  payload: TranslatorCompileRequest,
): Promise<TranslatorCompileResponse> => {
  const { data } = await bffClient.post(
    `${NDXPRO_API}/translator/translators/compile`,
    payload,
  );
  return data;
};

export const createTranslator = async (payload: TranslatorCreateRequest) => {
  const { data } = await bffClient.post(
    `${NDXPRO_API}/translator/translators`,
    payload,
  );
  return data;
};

export const getTranslators = async (
  payload: TranslatorsRequestParams,
): Promise<PaginatedResponse<TranslatorType>> => {
  const { data } = await bffClient.get(`${NDXPRO_API}/translator/translators`, {
    params: payload,
  });
  return data;
};

export const updateTranslator = async (
  translatorId: number,
  payload: TranslatorUpdateRequest,
): Promise<TranslatorType> => {
  const { data } = await bffClient.put(
    `${NDXPRO_API}/translator/translators/${translatorId}`,
    payload,
  );
  return data;
};

export const patchTranslatorControl = async (
  translatorId: number,
  payload: TranslatorControlRequest,
): Promise<TranslatorType> => {
  const { data } = await bffClient.patch(
    `${NDXPRO_API}/translator/translators/${translatorId}`,
    payload,
  );
  return data;
};

export const deleteTranslator = async (translatorId: number) => {
  const { data } = await bffClient.delete(
    `${NDXPRO_API}/translator/translators/${translatorId}`,
  );
  return data;
};

export const postTranslatorTest = async (
  translatorId: number,
  payload: TranslatorTestRequest,
): Promise<TranslatorTestResponse> => {
  const { data } = await bffClient.post(
    `${NDXPRO_API}/translator/translators-test/${translatorId}`,
    payload,
  );
  return data;
};

export const getTranslatorLogs = async (
  translatorId: number,
  startLineNum?: number,
) => {
  const { data } = await bffClient.get<LogResponse>(
    `${NDXPRO_API}/translator/logs`,
    { params: { translatorId, startLineNum } },
  );
  return data;
};

export const getTranslatorSample = async (translatorName: string) => {
  const { data } = await bffClient.get(
    `${NDXPRO_API}/translator/translators/sample`,
    {
      params: { name: translatorName },
    },
  );
  return data;
};
