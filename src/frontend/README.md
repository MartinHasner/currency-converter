# Be-terna Currency Converter - Frontend

A production-ready React + TypeScript + Vite frontend application for currency conversion with real-time exchange rates and historical data visualization.

## 🚀 Features

- **Real-time Currency Conversion** - Convert between multiple currencies with live exchange rates
- **Historical Rate Charts** - Visualize exchange rate trends over time (7d, 30d, 90d, 1y)
- **Favorite Currency Pairs** - Save frequently used currency pairs for quick access
- **Dark Mode Support** - Toggle between light and dark themes with persistent preference
- **Responsive Design** - Mobile-first design that works on all devices
- **Accessibility** - ARIA labels, keyboard navigation, and screen reader support
- **Production Ready** - Dockerized, optimized builds, and comprehensive test coverage

## 🎨 Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Material-UI (MUI)** - Component library with be-terna branding
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **Vitest** - Unit testing
- **React Testing Library** - Component testing

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── CurrencyConverter.tsx
│   ├── HistoricalChart.tsx
│   ├── Favorites.tsx
│   ├── DarkModeToggle.tsx
│   └── __tests__/      # Component tests
├── services/           # API services
│   └── api.ts
├── styles/            # Global styles
│   └── globals.css
├── types/             # TypeScript types
│   └── index.ts
├── theme.ts           # MUI theme configuration
├── App.tsx            # Main app component
└── main.tsx           # Application entry point
```

## 🚦 Getting Started

### Prerequisites

- Node.js 20 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

### Environment Variables

Create a `.env` file with:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

### Development

```bash
# Start development server
npm run dev

# Server runs at http://localhost:3000
```

### Building

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

### Linting

```bash
# Run ESLint
npm run lint
```

## 🐳 Docker

### Build Docker Image

```bash
docker build -t currency-converter-frontend .
```

### Run Docker Container

```bash
docker run -p 80:80 currency-converter-frontend
```

## 🎨 Be-terna Branding

The application uses be-terna's corporate colors:

- **Primary (Dark Blue/Petrol)**: #003B5C
- **Secondary (Orange)**: #FF6B35

Fonts:
- **Headings**: Montserrat
- **Body**: Inter

## 📱 Components

### CurrencyConverter
Main conversion component with amount input, currency selectors, and conversion results.

### HistoricalChart
Interactive chart showing exchange rate trends with time period selectors.

### Favorites
Manage favorite currency pairs with localStorage persistence.

### DarkModeToggle
Theme switcher with localStorage persistence.

## 🔒 Security

- Input validation for all user inputs
- XSS protection via React's built-in escaping
- HTTPS enforcement in production
- Security headers in nginx configuration

## ♿ Accessibility

- ARIA labels on all interactive elements
- Keyboard navigation support
- Screen reader compatible
- High contrast mode support
- Focus indicators

## 📊 Performance

- Code splitting with dynamic imports
- Lazy loading of components
- Optimized bundle size with manual chunks
- Gzip compression
- Asset caching strategies

## 🧪 Testing

Tests are written using Vitest and React Testing Library:

- Component rendering tests
- User interaction tests
- API integration tests
- Accessibility tests

## 📄 License

This project is part of the be-terna currency converter application.

## 👨‍💻 Development

Built with ❤️ using modern web technologies following React best practices and TypeScript strict mode.
