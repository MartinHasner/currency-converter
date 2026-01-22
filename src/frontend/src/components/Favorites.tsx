import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  TextField,
  Button,
  Alert,
  Fade,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Star as StarIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import type { FavoritePair } from '../types';

interface FavoritesProps {
  currentFrom?: string;
  currentTo?: string;
  onSelectPair?: (from: string, to: string) => void;
}

const STORAGE_KEY = 'currency_converter_favorites';

export const Favorites: React.FC<FavoritesProps> = ({
  currentFrom,
  currentTo,
  onSelectPair,
}) => {
  const [favorites, setFavorites] = useState<FavoritePair[]>([]);
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadFavorites();
  }, []);

  useEffect(() => {
    saveFavorites();
  }, [favorites]);

  const loadFavorites = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as FavoritePair[];
        setFavorites(parsed);
      }
    } catch (err) {
      console.error('Failed to load favorites:', err);
      setError('Failed to load favorites from storage');
    }
  };

  const saveFavorites = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (err) {
      console.error('Failed to save favorites:', err);
      setError('Failed to save favorites to storage');
    }
  };

  const addFavorite = (from?: string, to?: string) => {
    const fromCurrency = from || newFrom.toUpperCase().trim();
    const toCurrency = to || newTo.toUpperCase().trim();

    if (!fromCurrency || !toCurrency) {
      setError('Please enter both currencies');
      return;
    }

    if (fromCurrency === toCurrency) {
      setError('Cannot add the same currency pair');
      return;
    }

    const exists = favorites.some(
      (fav) => fav.from === fromCurrency && fav.to === toCurrency
    );

    if (exists) {
      setError('This pair is already in your favorites');
      return;
    }

    const newFavorite: FavoritePair = {
      id: `${fromCurrency}-${toCurrency}-${Date.now()}`,
      from: fromCurrency,
      to: toCurrency,
      label: `${fromCurrency}/${toCurrency}`,
      createdAt: new Date().toISOString(),
    };

    setFavorites([...favorites, newFavorite]);
    setNewFrom('');
    setNewTo('');
    setShowAddForm(false);
    setError(null);
    setSuccessMessage('Favorite pair added successfully');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const removeFavorite = (id: string) => {
    setFavorites(favorites.filter((fav) => fav.id !== id));
    setSuccessMessage('Favorite pair removed');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleSelectPair = (from: string, to: string) => {
    onSelectPair?.(from, to);
    setSuccessMessage(`Loaded ${from}/${to}`);
    setTimeout(() => setSuccessMessage(null), 2000);
  };

  const canAddCurrent = currentFrom && currentTo && currentFrom !== currentTo;

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <StarIcon color="secondary" />
          <Typography variant="h5" component="h3" sx={{ fontWeight: 600 }}>
            Favorite Pairs
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {canAddCurrent && !showAddForm && (
            <Tooltip title="Add current pair to favorites">
              <Button
                size="small"
                variant="outlined"
                startIcon={<StarIcon />}
                onClick={() => addFavorite(currentFrom, currentTo)}
                aria-label="Add current pair to favorites"
              >
                Save Current
              </Button>
            </Tooltip>
          )}
          
          <Button
            size="small"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowAddForm(!showAddForm)}
            aria-label={showAddForm ? 'Cancel add favorite' : 'Add favorite pair'}
          >
            {showAddForm ? 'Cancel' : 'Add New'}
          </Button>
        </Box>
      </Box>

      {error && (
        <Fade in>
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        </Fade>
      )}

      {successMessage && (
        <Fade in>
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage(null)}>
            {successMessage}
          </Alert>
        </Fade>
      )}

      {showAddForm && (
        <Fade in>
          <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Add a new favorite currency pair
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                label="From"
                placeholder="USD"
                value={newFrom}
                onChange={(e) => setNewFrom(e.target.value.toUpperCase())}
                size="small"
                inputProps={{
                  maxLength: 3,
                  style: { textTransform: 'uppercase' },
                }}
                sx={{ flex: 1 }}
              />
              <TextField
                label="To"
                placeholder="EUR"
                value={newTo}
                onChange={(e) => setNewTo(e.target.value.toUpperCase())}
                size="small"
                inputProps={{
                  maxLength: 3,
                  style: { textTransform: 'uppercase' },
                }}
                sx={{ flex: 1 }}
              />
              <Button
                variant="contained"
                onClick={() => addFavorite()}
                disabled={!newFrom || !newTo}
              >
                Add
              </Button>
            </Box>
          </Box>
        </Fade>
      )}

      {favorites.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 6,
            color: 'text.secondary',
          }}
        >
          <StarIcon sx={{ fontSize: 64, opacity: 0.3, mb: 2 }} />
          <Typography variant="body1">
            No favorite pairs yet
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Add your frequently used currency pairs for quick access
          </Typography>
        </Box>
      ) : (
        <>
          <Divider sx={{ mb: 2 }} />
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            {favorites.map((favorite) => (
              <Chip
                key={favorite.id}
                label={favorite.label}
                onClick={() => handleSelectPair(favorite.from, favorite.to)}
                onDelete={() => removeFavorite(favorite.id)}
                deleteIcon={
                  <Tooltip title="Remove from favorites">
                    <DeleteIcon />
                  </Tooltip>
                }
                color="primary"
                variant="outlined"
                sx={{
                  fontWeight: 500,
                  fontSize: '0.9rem',
                  py: 2.5,
                  '&:hover': {
                    bgcolor: 'primary.main',
                    color: 'white',
                    transform: 'translateY(-2px)',
                    boxShadow: 2,
                  },
                  transition: 'all 0.2s ease-in-out',
                  cursor: 'pointer',
                }}
              />
            ))}
          </Box>
        </>
      )}

      {favorites.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Click on a pair to load it in the converter
        </Typography>
      )}
    </Paper>
  );
};
