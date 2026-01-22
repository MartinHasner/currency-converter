import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { Brightness4 as Brightness4Icon, Brightness7 as Brightness7Icon } from '@mui/icons-material';

interface DarkModeToggleProps {
  onToggle?: (isDark: boolean) => void;
}

const STORAGE_KEY = 'currency_converter_theme';

export const DarkModeToggle: React.FC<DarkModeToggleProps> = ({ onToggle }) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      return stored === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    applyTheme(isDark);
    localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
    onToggle?.(isDark);
  }, [isDark, onToggle]);

  const applyTheme = (dark: boolean) => {
    document.body.setAttribute('data-theme', dark ? 'dark' : 'light');
  };

  const handleToggle = () => {
    setIsDark(!isDark);
  };

  return (
    <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <IconButton
        onClick={handleToggle}
        color="inherit"
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        sx={{
          transition: 'transform 0.3s ease-in-out',
          '&:hover': {
            transform: 'rotate(180deg)',
          },
        }}
      >
        {isDark ? <Brightness7Icon /> : <Brightness4Icon />}
      </IconButton>
    </Tooltip>
  );
};
