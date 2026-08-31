import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import {
  FormBuilderSDKError,
  AuthenticationError,
  NotFoundError,
  ValidationError,
  NetworkError,
  APIError,
  ServerError,
} from '../errors/sdk-errors';
import { ErrorMessages } from '../constants/error-messages';

const axiosInstance = (axios as any).default || axios;

/**
 * HTTP Client with comprehensive error handling
 */
export class HttpClient {
  private instance: AxiosInstance;

  constructor(baseURL: string, authToken?: string) {
    this.instance = axiosInstance.create({
      baseURL,
      timeout: 30000
    });

    // Response interceptor for error handling
    this.instance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        return Promise.reject(this.handleError(error));
      },
    );
  }

  /**
   * Handle and transform axios errors into SDK-specific errors
   */
  private handleError(error: AxiosError): FormBuilderSDKError {
    // Network errors (no response)
    if (!error.response) {
      return new NetworkError(
        error.message || ErrorMessages.NETWORK_REQUEST_FAILED,
        undefined,
        error,
      );
    }

    const status = error.response.status;
    const errorData: any = error.response.data;
    const errorMessage =
      errorData?.message || error.message || ErrorMessages.API_REQUEST_FAILED;

    // Map HTTP status codes to specific error types
    switch (status) {
      case 400:
        return new ValidationError(errorMessage);
      case 401:
      case 403:
        return new AuthenticationError(errorMessage, status, error);
      case 404:
        return new NotFoundError(errorMessage, status, error);
      case 422:
        return new ValidationError(errorMessage);
      case 500:
      case 502:
      case 503:
      case 504:
        return new ServerError(
          errorMessage || ErrorMessages.INTERNAL_SERVER_ERROR,
          status,
          error,
        );
      default:
        return new APIError(errorMessage, status, error);
    }
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.get<T>(url, config);
    return response.data;
  }

  async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }

  async patch<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.delete<T>(url, config);
    return response.data;
  }
}
