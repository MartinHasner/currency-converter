export interface Currency {
  code: string;
  name: string;
  symbol?: string;
}

export interface ConversionRequest {
  from: string;
  to: string;
  amount: number;
}

export interface ConversionResponse {
  from: string;
  to: string;
  amount: number;
  result: number;
  rate: number;
  timestamp: string;
}

export interface HistoricalRatesRequest {
  from: string;
  to: string;
  startDate: string;
  endDate: string;
}

export interface HistoricalDataPoint {
  date: string;
  rate: number;
}

export interface HistoricalRatesResponse {
  from: string;
  to: string;
  rates: HistoricalDataPoint[];
}

export interface FavoritePair {
  id: string;
  from: string;
  to: string;
  label?: string;
  createdAt: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export type TimePeriod = '7d' | '30d' | '90d' | '1y';
