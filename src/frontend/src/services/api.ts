import axios, { type AxiosInstance, AxiosError } from 'axios';
import type {
  Currency,
  ConversionRequest,
  ConversionResponse,
  HistoricalRatesRequest,
  HistoricalRatesResponse,
  ApiError,
} from '../types';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
    
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      const data = error.response.data as Record<string, unknown>;
      return {
        message: (data?.message as string) || 'An error occurred while processing your request',
        code: error.response.status.toString(),
        details: data,
      };
    } else if (error.request) {
      return {
        message: 'Unable to reach the server. Please check your internet connection.',
        code: 'NETWORK_ERROR',
      };
    } else {
      return {
        message: error.message || 'An unexpected error occurred',
        code: 'UNKNOWN_ERROR',
      };
    }
  }

  async convertCurrency(request: ConversionRequest): Promise<ConversionResponse> {
    const response = await this.client.post<ConversionResponse>('/convert', request);
    return response.data;
  }

  async getHistoricalRates(request: HistoricalRatesRequest): Promise<HistoricalRatesResponse> {
    const response = await this.client.get<HistoricalRatesResponse>('/historical', {
      params: {
        from: request.from,
        to: request.to,
        startDate: request.startDate,
        endDate: request.endDate,
      },
    });
    return response.data;
  }

  async getCurrencies(): Promise<Currency[]> {
    const response = await this.client.get<Currency[]>('/currencies');
    return response.data;
  }

  async getExchangeRate(from: string, to: string): Promise<number> {
    const response = await this.client.get<{ rate: number }>('/rate', {
      params: { from, to },
    });
    return response.data.rate;
  }
}

export const apiService = new ApiService();
