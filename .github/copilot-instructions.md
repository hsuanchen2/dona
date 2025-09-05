# CLAUDE.md

This file provides guidance for Copilot when working with code in this repository.

## Development Commands

### Core Commands

- `npm run dev` – Start the development server (localhost:3000)
- `npm run build` – Build the production version
- `npm run start` – Start the production server
- `npm run lint` – Run ESLint to check code quality

### Docker Commands

- `docker build -t my-app .` – Build the Docker image
- `docker-compose up` – Run using Docker Compose

## Project Structure

### Tech Stack

- **Framework**: Next.js 15 with App Router
- **UI Library**: Material-UI (MUI) v6 with custom themes
- **Charts**: ECharts with echarts-for-react
- **Styling**: Emotion (CSS-in-JS) integrated with the MUI theme system
- **State Management**: Redux + React Hook Form
- **Themes**: `next-themes` for light/dark mode switching
- **Fonts**: Google Fonts (Noto Sans TC, Roboto) + Geist
- **Tests**: Vitest for unit and Playwright for end-to-end testing

### Key Directories

- `app/` – Next.js App Router pages and layouts
- `components/` – Functionally organized reusable UI components
- `services/` – API service functions (e.g., holders.ts, contact.ts)
- `types/` – TypeScript type definitions
- `theme/` – Custom MUI theme configuration and providers
- `hooks/` – Custom React hooks
- `utils/` – Utility functions
- `enums/` – TypeScript enums

### Architecture Patterns

#### Theme System

- Dual theme providers: `next-themes` + `CustomThemeProvider`
- Custom MUI themes supporting light and dark modes
- Font configuration includes Traditional Chinese (Noto Sans TC) and English (Roboto)
- Custom color palettes and shadows for both themes

#### API Structure

- API calls are handled in the `services/` layer
- TypeScript interfaces for API responses are defined in `types/`
- Base URL is configured via the `NEXT_PUBLIC_BASE_URL` environment variable

#### Component Organization

- Feature-based component structure (e.g., `directors/`, `contact/`, `global/`)
- Reusable global components (e.g., `Header`, `Drawer`, `SearchInput`)
- Chart components built with ECharts and custom configurations

#### Data Flow

- Holding data is fetched from API services
- Utility functions transform data for chart and table formats
- Redux is used for state sharing across components
- React Hook Form is used for form handling

### Path Aliases

- `@/*` – Project root
- `@components/*` – Components directory

### Docker Configuration

- Multi-stage Dockerfile optimized for production
- Independent output configuration to minimize container size
- Production settings configured with telemetry disabled
