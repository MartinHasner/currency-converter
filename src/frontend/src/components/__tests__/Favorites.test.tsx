import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Favorites } from '../Favorites';

describe('Favorites', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders the favorites component', () => {
    render(<Favorites />);
    
    expect(screen.getByText('Favorite Pairs')).toBeInTheDocument();
  });

  it('displays add new button', () => {
    render(<Favorites />);
    
    expect(screen.getByRole('button', { name: /add new/i })).toBeInTheDocument();
  });

  it('displays empty state when no favorites exist', () => {
    render(<Favorites />);
    
    expect(screen.getByText(/no favorite pairs yet/i)).toBeInTheDocument();
  });

  it('shows add form when add new button is clicked', async () => {
    render(<Favorites />);
    const user = userEvent.setup();
    
    const addButton = screen.getByRole('button', { name: /add new/i });
    await user.click(addButton);
    
    expect(screen.getByLabelText('From')).toBeInTheDocument();
    expect(screen.getByLabelText('To')).toBeInTheDocument();
  });

  it('adds a new favorite pair', async () => {
    render(<Favorites />);
    const user = userEvent.setup();
    
    const addButton = screen.getByRole('button', { name: /add new/i });
    await user.click(addButton);
    
    const fromInput = screen.getByLabelText('From');
    const toInput = screen.getByLabelText('To');
    
    await user.type(fromInput, 'USD');
    await user.type(toInput, 'EUR');
    
    const submitButton = screen.getByRole('button', { name: /^add$/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('USD/EUR')).toBeInTheDocument();
    });
  });

  it('displays save current button when currencies are provided', () => {
    render(<Favorites currentFrom="USD" currentTo="EUR" />);
    
    expect(screen.getByRole('button', { name: /save current/i })).toBeInTheDocument();
  });

  it('saves current pair to favorites', async () => {
    render(<Favorites currentFrom="USD" currentTo="EUR" />);
    const user = userEvent.setup();
    
    const saveCurrentButton = screen.getByRole('button', { name: /save current/i });
    await user.click(saveCurrentButton);
    
    await waitFor(() => {
      expect(screen.getByText('USD/EUR')).toBeInTheDocument();
    });
  });

  it('calls onSelectPair when a favorite is clicked', async () => {
    const mockOnSelectPair = vi.fn();
    render(<Favorites onSelectPair={mockOnSelectPair} />);
    const user = userEvent.setup();
    
    const addButton = screen.getByRole('button', { name: /add new/i });
    await user.click(addButton);
    
    const fromInput = screen.getByLabelText('From');
    const toInput = screen.getByLabelText('To');
    
    await user.type(fromInput, 'USD');
    await user.type(toInput, 'EUR');
    
    const submitButton = screen.getByRole('button', { name: /^add$/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('USD/EUR')).toBeInTheDocument();
    });
    
    const favoriteChip = screen.getByText('USD/EUR');
    await user.click(favoriteChip);
    
    expect(mockOnSelectPair).toHaveBeenCalledWith('USD', 'EUR');
  });

  it('removes a favorite pair', async () => {
    render(<Favorites />);
    const user = userEvent.setup();
    
    const addButton = screen.getByRole('button', { name: /add new/i });
    await user.click(addButton);
    
    const fromInput = screen.getByLabelText('From');
    const toInput = screen.getByLabelText('To');
    
    await user.type(fromInput, 'USD');
    await user.type(toInput, 'EUR');
    
    const submitButton = screen.getByRole('button', { name: /^add$/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('USD/EUR')).toBeInTheDocument();
    });
    
    const deleteButtons = screen.getAllByTestId('CancelIcon');
    await user.click(deleteButtons[0]);
    
    await waitFor(() => {
      expect(screen.queryByText('USD/EUR')).not.toBeInTheDocument();
    });
  });

  it('prevents adding duplicate favorites', async () => {
    render(<Favorites />);
    const user = userEvent.setup();
    
    const addButton = screen.getByRole('button', { name: /add new/i });
    await user.click(addButton);
    
    const fromInput = screen.getByLabelText('From');
    const toInput = screen.getByLabelText('To');
    
    await user.type(fromInput, 'USD');
    await user.type(toInput, 'EUR');
    
    const submitButton = screen.getByRole('button', { name: /^add$/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('USD/EUR')).toBeInTheDocument();
    });
    
    const addButtonAgain = screen.getByRole('button', { name: /add new/i });
    await user.click(addButtonAgain);
    
    const fromInput2 = screen.getByLabelText('From');
    const toInput2 = screen.getByLabelText('To');
    
    await user.type(fromInput2, 'USD');
    await user.type(toInput2, 'EUR');
    
    const submitButton2 = screen.getByRole('button', { name: /^add$/i });
    await user.click(submitButton2);
    
    await waitFor(() => {
      expect(screen.getByText(/already in your favorites/i)).toBeInTheDocument();
    });
  });

  it('persists favorites to localStorage', async () => {
    render(<Favorites />);
    const user = userEvent.setup();
    
    const addButton = screen.getByRole('button', { name: /add new/i });
    await user.click(addButton);
    
    const fromInput = screen.getByLabelText('From');
    const toInput = screen.getByLabelText('To');
    
    await user.type(fromInput, 'USD');
    await user.type(toInput, 'EUR');
    
    const submitButton = screen.getByRole('button', { name: /^add$/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      const stored = localStorage.getItem('currency_converter_favorites');
      expect(stored).toBeTruthy();
      
      if (stored) {
        const parsed = JSON.parse(stored);
        expect(parsed).toHaveLength(1);
        expect(parsed[0].from).toBe('USD');
        expect(parsed[0].to).toBe('EUR');
      }
    });
  });
});
