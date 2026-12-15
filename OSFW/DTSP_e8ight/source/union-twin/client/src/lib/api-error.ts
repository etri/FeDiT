import axios from 'axios';

interface ApiErrorBody {
  detail?: string;
  title?: string;
  error?: { message?: string };
}

export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function isNetworkError(error: unknown) {
  return axios.isAxiosError(error) && !error.response;
}

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    return data?.detail ?? data?.error?.message ?? data?.title ?? error.message;
  }
  return error instanceof Error ? error.message : undefined;
}
