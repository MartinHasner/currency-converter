import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HistoricalChart } from '../HistoricalChart';
import { apiService } from '../../services/api';

vi.mock('../../services/api');

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
}));

describe('HistoricalChart', () => {
  const mockHistoricalData = {
    from: 'USD',
    to: 'EUR',
    rates: [
      { date: '2024-01-01', rate: 0.85 },
      { date: '2024-01-02', rate: 0.855 },
      { date: '2024-01-03', rate: 0.86 },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiService.getHistoricalRates).mockResolvedValue(mockHistoricalData);
  });

  it('renders the historical chart component', () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    expect(screen.getByText('Exchange Rate History')).toBeInTheDocument();
  });

  it('displays currency pair', () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    expect(screen.getByText('USD to EUR')).toBeInTheDocument();
  });

  it('renders time period selector buttons', () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    expect(screen.getByRole('button', { name: /7d/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /30d/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /90d/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /1y/i })).toBeInTheDocument();
  });

  it('fetches historical data on mount', async () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    await waitFor(() => {
      expect(apiService.getHistoricalRates).toHaveBeenCalledTimes(1);
    });
  });

  it('changes time period when button is clicked', async () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    const user = userEvent.setup();
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /7d/i })).toBeInTheDocument();
    });
    
    const button7d = screen.getByRole('button', { name: /7d/i });
    await user.click(button7d);
    
    await waitFor(() => {
      expect(apiService.getHistoricalRates).toHaveBeenCalled();
    });
  });

  it('displays loading state while fetching data', () => {
    vi.mocked(apiService.getHistoricalRates).mockImplementation(
      () => new Promise(() => {})
    );
    
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('displays error message on fetch failure', async () => {
    vi.mocked(apiService.getHistoricalRates).mockRejectedValue({
      message: 'Failed to fetch historical data',
    });
    
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    await waitFor(() => {
      expect(screen.getByText(/failed to fetch historical data/i)).toBeInTheDocument();
    });
  });

  it('renders chart when data is loaded', async () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    await waitFor(() => {
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });
  });

  it('displays change percentage', async () => {
    render(<HistoricalChart fromCurrency="USD" toCurrency="EUR" />);
    
    await waitFor(() => {
      expect(screen.getByText(/change/i)).toBeInTheDocument();
    });
  });
});
