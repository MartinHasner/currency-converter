import React, { useState, useMemo } from 'react';
import {
  ThemeProvider,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
} from '@mui/material';
import { createAppTheme } from './theme';
import { DarkModeToggle } from './components/DarkModeToggle';
import { CurrencyConverter } from './components/CurrencyConverter';
import { HistoricalChart } from './components/HistoricalChart';
import { Favorites } from './components/Favorites';
import type { ConversionResponse } from './types';

const App: React.FC = () => {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('currency_converter_theme');
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');

  const theme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  const handleThemeToggle = (isDark: boolean) => {
    setThemeMode(isDark ? 'dark' : 'light');
  };

  const handleConversionSuccess = (result: ConversionResponse) => {
    setFromCurrency(result.from);
    setToCurrency(result.to);
  };

  const handleSelectFavoritePair = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: (theme) =>
            theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, #0F1419 0%, #1A1F2E 50%, #252B3A 100%)'
              : 'linear-gradient(135deg, #F5F7FA 0%, #FFFFFF 50%, #E8ECF1 100%)',
          transition: 'background 0.3s ease-in-out',
        }}
      >
        {/* Header */}
        <AppBar
          position="static"
          elevation={1}
          sx={{
            bgcolor: 'primary.main',
            backgroundImage: 'linear-gradient(135deg, rgba(0, 59, 92, 0.95) 0%, rgba(0, 42, 66, 0.95) 100%)',
          }}
        >
          <Toolbar>
            <Typography
              variant="h6"
              component="h1"
              sx={{
                flexGrow: 1,
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                letterSpacing: '0.5px',
              }}
            >
              Be-terna Currency Converter
            </Typography>
            <DarkModeToggle onToggle={handleThemeToggle} />
          </Toolbar>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {/* Top Row */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4 }}>
              {/* Currency Converter */}
              <Box sx={{ flex: 1 }}>
                <CurrencyConverter onConversionSuccess={handleConversionSuccess} />
              </Box>

              {/* Favorites */}
              <Box sx={{ flex: 1 }}>
                <Favorites
                  currentFrom={fromCurrency}
                  currentTo={toCurrency}
                  onSelectPair={handleSelectFavoritePair}
                />
              </Box>
            </Box>

            {/* Historical Chart */}
            <Box>
              <HistoricalChart
                fromCurrency={fromCurrency}
                toCurrency={toCurrency}
              />
            </Box>
          </Box>
        </Container>

        {/* Footer */}
        <Box
          component="footer"
          sx={{
            py: 3,
            px: 2,
            mt: 'auto',
            textAlign: 'center',
            borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Be-terna Currency Converter. All rights reserved.
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Built with React, TypeScript, Material-UI & Recharts
          </Typography>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default App;
