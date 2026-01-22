import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  ButtonGroup,
  Button,
  Alert,
  Skeleton,
  useTheme,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { apiService } from '../services/api';
import type { HistoricalDataPoint, TimePeriod, ApiError } from '../types';

interface HistoricalChartProps {
  fromCurrency: string;
  toCurrency: string;
}

interface ChartDataPoint {
  date: string;
  rate: number;
  formattedDate: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
  }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 2,
          bgcolor: 'background.paper',
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {String(label)}
        </Typography>
        <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700 }}>
          {payload[0].value?.toFixed(6)}
        </Typography>
      </Paper>
    );
  }
  return null;
};

export const HistoricalChart: React.FC<HistoricalChartProps> = ({
  fromCurrency,
  toCurrency,
}) => {
  const theme = useTheme();
  const [period, setPeriod] = useState<TimePeriod>('30d');
  const [data, setData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (fromCurrency && toCurrency) {
      fetchHistoricalData();
    }
  }, [fromCurrency, toCurrency, period]);

  const getDateRange = (timePeriod: TimePeriod): { startDate: string; endDate: string } => {
    const endDate = new Date();
    const startDate = new Date();

    switch (timePeriod) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  const fetchHistoricalData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { startDate, endDate } = getDateRange(period);
      const response = await apiService.getHistoricalRates({
        from: fromCurrency,
        to: toCurrency,
        startDate,
        endDate,
      });

      const formattedData: ChartDataPoint[] = response.rates.map((point: HistoricalDataPoint) => ({
        date: point.date,
        rate: point.rate,
        formattedDate: formatDate(point.date),
      }));

      setData(formattedData);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  };

  const getChangePercentage = (): number => {
    if (data.length < 2) return 0;
    const firstRate = data[0].rate;
    const lastRate = data[data.length - 1].rate;
    return ((lastRate - firstRate) / firstRate) * 100;
  };

  const changePercentage = getChangePercentage();
  const isPositive = changePercentage >= 0;

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
            Exchange Rate History
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {fromCurrency} to {toCurrency}
          </Typography>
        </Box>
        
        {data.length > 0 && (
          <Box sx={{ textAlign: 'right' }}>
            <Typography
              variant="h6"
              sx={{
                color: isPositive ? 'success.main' : 'error.main',
                fontWeight: 700,
              }}
            >
              {isPositive ? '+' : ''}{changePercentage.toFixed(2)}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {period} change
            </Typography>
          </Box>
        )}
      </Box>

      <ButtonGroup
        variant="outlined"
        size="small"
        sx={{ mb: 3 }}
        aria-label="Time period selector"
      >
        {(['7d', '30d', '90d', '1y'] as TimePeriod[]).map((p) => (
          <Button
            key={p}
            onClick={() => setPeriod(p)}
            variant={period === p ? 'contained' : 'outlined'}
            sx={{
              minWidth: 60,
            }}
          >
            {p.toUpperCase()}
          </Button>
        ))}
      </ButtonGroup>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ width: '100%', height: 400 }}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Skeleton variant="rectangular" height={300} />
            <Skeleton variant="text" />
            <Skeleton variant="text" width="60%" />
          </Box>
        ) : data.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <Typography variant="body1" color="text.secondary">
              {error ? 'Unable to load chart data' : 'Select currencies to view historical rates'}
            </Typography>
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={theme.palette.divider}
              />
              <XAxis
                dataKey="formattedDate"
                stroke={theme.palette.text.secondary}
                style={{
                  fontSize: '0.75rem',
                }}
              />
              <YAxis
                stroke={theme.palette.text.secondary}
                style={{
                  fontSize: '0.75rem',
                }}
                domain={['auto', 'auto']}
                tickFormatter={(value) => value.toFixed(4)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="rate"
                stroke={theme.palette.primary.main}
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 6,
                  fill: theme.palette.secondary.main,
                  stroke: theme.palette.background.paper,
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Box>
    </Paper>
  );
};
