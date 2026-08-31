/**
 * Envelope shape the frontend expects from every endpoint in this service:
 * it checks `response.data.success` before reading `response.data.data`.
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const ok = <T>(data: T): ApiResponse<T> => ({ success: true, data });
