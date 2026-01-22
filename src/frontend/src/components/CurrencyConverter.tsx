import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Alert,
  Autocomplete,
  IconButton,
  InputAdornment,
  Divider,
  Fade,
  Skeleton,
} from '@mui/material';
import {
  SwapVert as SwapVertIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { apiService } from '../services/api';
import type { Currency, ConversionResponse, ApiError } from '../types';

interface CurrencyConverterProps {
  onConversionSuccess?: (result: ConversionResponse) => void;
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ onConversionSuccess }) => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(true);
  const [amount, setAmount] = useState<string>('100');
  const [fromCurrency, setFromCurrency] = useState<Currency | null>(null);
  const [toCurrency, setToCurrency] = useState<Currency | null>(null);
  const [result, setResult] = useState<ConversionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      setLoadingCurrencies(true);
      const data = await apiService.getCurrencies();
      setCurrencies(data);
      
      const usd = data.find(c => c.code === 'USD');
      const eur = data.find(c => c.code === 'EUR');
      
      if (usd) setFromCurrency(usd);
      if (eur) setToCurrency(eur);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
    } finally {
      setLoadingCurrencies(false);
    }
  };

  const handleConvert = async () => {
    if (!fromCurrency || !toCurrency || !amount) {
      setError('Please fill in all fields');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.convertCurrency({
        from: fromCurrency.code,
        to: toCurrency.code,
        amount: numAmount,
      });
      
      setResult(response);
      onConversionSuccess?.(response);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSwapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    setResult(null);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      setResult(null);
    }
  };

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        p: 4, 
        maxWidth: 600, 
        mx: 'auto',
        background: (theme) => theme.palette.mode === 'dark' 
          ? 'linear-gradient(135deg, #1A1F2E 0%, #252B3A 100%)'
          : 'linear-gradient(135deg, #FFFFFF 0%, #F5F7FA 100%)',
      }}
    >
      <Typography 
        variant="h4" 
        component="h2" 
        gutterBottom 
        sx={{ 
          fontWeight: 700, 
          color: 'primary.main',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <TrendingUpIcon /> Currency Converter
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Convert currencies with real-time exchange rates
      </Typography>

      <Box component="form" noValidate autoComplete="off">
        {/* Amount Input */}
        <TextField
          fullWidth
          label="Amount"
          value={amount}
          onChange={handleAmountChange}
          type="text"
          inputMode="decimal"
          placeholder="Enter amount"
          aria-label="Amount to convert"
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Typography color="text.secondary" fontWeight={500}>
                  {fromCurrency?.symbol || '$'}
                </Typography>
              </InputAdornment>
            ),
          }}
        />

        {/* From Currency */}
        {loadingCurrencies ? (
          <Skeleton variant="rounded" height={56} sx={{ mb: 2 }} />
        ) : (
          <Autocomplete
            fullWidth
            options={currencies}
            getOptionLabel={(option) => `${option.code} - ${option.name}`}
            value={fromCurrency}
            onChange={(_, newValue) => {
              setFromCurrency(newValue);
              setResult(null);
            }}
            renderInput={(params) => (
              <TextField {...params} label="From" placeholder="Select currency" />
            )}
            sx={{ mb: 2 }}
            aria-label="From currency"
          />
        )}

        {/* Swap Button */}
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
          <IconButton
            onClick={handleSwapCurrencies}
            disabled={!fromCurrency || !toCurrency}
            aria-label="Swap currencies"
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': {
                bgcolor: 'primary.dark',
                transform: 'rotate(180deg)',
              },
              transition: 'all 0.3s ease-in-out',
            }}
          >
            <SwapVertIcon />
          </IconButton>
        </Box>

        {/* To Currency */}
        {loadingCurrencies ? (
          <Skeleton variant="rounded" height={56} sx={{ mb: 3 }} />
        ) : (
          <Autocomplete
            fullWidth
            options={currencies}
            getOptionLabel={(option) => `${option.code} - ${option.name}`}
            value={toCurrency}
            onChange={(_, newValue) => {
              setToCurrency(newValue);
              setResult(null);
            }}
            renderInput={(params) => (
              <TextField {...params} label="To" placeholder="Select currency" />
            )}
            sx={{ mb: 3 }}
            aria-label="To currency"
          />
        )}

        {/* Convert Button */}
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleConvert}
          disabled={loading || !fromCurrency || !toCurrency || !amount}
          sx={{ mb: 2, py: 1.5 }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            'Convert'
          )}
        </Button>
      </Box>

      {/* Error Display */}
      {error && (
        <Fade in>
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        </Fade>
      )}

      {/* Result Display */}
      {result && (
        <Fade in>
          <Box>
            <Divider sx={{ my: 3 }} />
            <Box
              sx={{
                p: 3,
                bgcolor: (theme) => theme.palette.mode === 'dark' 
                  ? 'rgba(255, 107, 53, 0.1)' 
                  : 'rgba(0, 59, 92, 0.05)',
                borderRadius: 2,
                border: (theme) => `2px solid ${theme.palette.primary.main}`,
              }}
            >
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Conversion Result
              </Typography>
              <Typography 
                variant="h3" 
                component="div" 
                sx={{ 
                  fontWeight: 700, 
                  color: 'primary.main',
                  mb: 2,
                }}
              >
                {result.result.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                {result.to}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {result.amount} {result.from} = {result.result.toFixed(4)} {result.to}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Exchange Rate: 1 {result.from} = {result.rate.toFixed(6)} {result.to}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Last updated: {new Date(result.timestamp).toLocaleString()}
              </Typography>
            </Box>
          </Box>
        </Fade>
      )}
    </Paper>
  );
};
