import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CurrencyConverter } from '../CurrencyConverter';
import { apiService } from '../../services/api';

vi.mock('../../services/api');

describe('CurrencyConverter', () => {
  const mockCurrencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
  ];

  const mockConversionResponse = {
    from: 'USD',
    to: 'EUR',
    amount: 100,
    result: 85.5,
    rate: 0.855,
    timestamp: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiService.getCurrencies).mockResolvedValue(mockCurrencies);
  });

  it('renders the currency converter component', async () => {
    render(<CurrencyConverter />);
    
    await waitFor(() => {
      expect(screen.getByText('Currency Converter')).toBeInTheDocument();
    });
  });

  it('loads currencies on mount', async () => {
    render(<CurrencyConverter />);
    
    await waitFor(() => {
      expect(apiService.getCurrencies).toHaveBeenCalledTimes(1);
    });
  });

  it('displays amount input field', async () => {
    render(<CurrencyConverter />);
    
    const amountInput = await screen.findByLabelText('Amount to convert');
    expect(amountInput).toBeInTheDocument();
  });

  it('displays convert button', async () => {
    render(<CurrencyConverter />);
    
    const convertButton = await screen.findByRole('button', { name: /convert/i });
    expect(convertButton).toBeInTheDocument();
  });

  it('performs currency conversion on button click', async () => {
    vi.mocked(apiService.convertCurrency).mockResolvedValue(mockConversionResponse);
    
    render(<CurrencyConverter />);
    const user = userEvent.setup();
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /convert/i })).toBeInTheDocument();
    });
    
    const convertButton = screen.getByRole('button', { name: /convert/i });
    await user.click(convertButton);
    
    await waitFor(() => {
      expect(apiService.convertCurrency).toHaveBeenCalled();
    });
  });

  it('displays conversion result after successful conversion', async () => {
    vi.mocked(apiService.convertCurrency).mockResolvedValue(mockConversionResponse);
    
    render(<CurrencyConverter />);
    const user = userEvent.setup();
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /convert/i })).toBeInTheDocument();
    });
    
    const convertButton = screen.getByRole('button', { name: /convert/i });
    await user.click(convertButton);
    
    await waitFor(() => {
      expect(screen.getByText(/conversion result/i)).toBeInTheDocument();
    });
  });

  it('handles swap currencies button', async () => {
    render(<CurrencyConverter />);
    
    await waitFor(() => {
      expect(screen.getByLabelText('Swap currencies')).toBeInTheDocument();
    });
    
    const swapButton = screen.getByLabelText('Swap currencies');
    expect(swapButton).toBeInTheDocument();
  });

  it('displays error message on conversion failure', async () => {
    vi.mocked(apiService.convertCurrency).mockRejectedValue({
      message: 'Conversion failed',
    });
    
    render(<CurrencyConverter />);
    const user = userEvent.setup();
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /convert/i })).toBeInTheDocument();
    });
    
    const convertButton = screen.getByRole('button', { name: /convert/i });
    await user.click(convertButton);
    
    await waitFor(() => {
      expect(screen.getByText(/conversion failed/i)).toBeInTheDocument();
    });
  });

  it('validates amount input', async () => {
    render(<CurrencyConverter />);
    const user = userEvent.setup();
    
    const amountInput = await screen.findByLabelText('Amount to convert');
    
    await user.clear(amountInput);
    await user.type(amountInput, '-100');
    
    const convertButton = screen.getByRole('button', { name: /convert/i });
    await user.click(convertButton);
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid amount/i)).toBeInTheDocument();
    });
  });
});
