import axios from 'axios';

import type { ApiError } from '@/types/error';
import type { AxiosError } from 'axios';

export const bffClient = axios.create({
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
    Accept: 'application/json',
  },
});

function redirectOnUnauthorized(error: AxiosError<Partial<ApiError>>) {
  const detail = error.response?.data?.detail;
  if (detail) error.message = detail;

  if (error.response?.status === 401 && typeof window !== 'undefined') {
    window.location.href = '/signin';
  }
  throw error;
}

bffClient.interceptors.response.use(
  (response) => response,
  redirectOnUnauthorized,
);
