# Business Metrics Dashboard

## Overview

This is a comprehensive business analytics dashboard that displays real-time metrics including sales, marketing costs, cost of goods sold (COGS), and net profit. The application features an interactive web interface with password authentication, dynamic charts, and period-based data visualization. It integrates with Google BigQuery for enterprise-grade data analytics and provides detailed income statement breakdowns with comparison capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with custom design system following SaaS dashboard patterns
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible interface
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Recharts for data visualization with responsive design

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL support for type-safe database operations
- **API Design**: RESTful API endpoints with structured error handling and response formatting
- **Session Management**: Connect-pg-simple for PostgreSQL-based session storage
- **Development**: Hot module replacement and development middleware integration

### Authentication System
- **Method**: Simple password-based authentication with localStorage persistence
- **Security**: Session-based authentication with secure session storage
- **Access Control**: Protected routes with authentication state management

### Data Processing
- **Analytics**: Time-period aggregation (daily, weekly, monthly) with percentage change calculations
- **Metrics Calculation**: Business KPIs including gross profit, operating margins, customer acquisition costs
- **Data Transformation**: BigQuery raw data converted to dashboard-ready metrics with comparison periods

### Design System
- **Theme**: Dark mode optimized with professional color palette
- **Typography**: Inter font family for clean, readable interface
- **Layout**: Responsive grid system with consistent spacing (Tailwind units)
- **Components**: Reusable metric cards, charts, and data tables following Lifetimely design patterns

## External Dependencies

### Cloud Services
- **Google BigQuery**: Primary data warehouse storing daily business metrics (46 fields including revenue, orders, marketing spend, customer segmentation)
- **BigQuery Dataset**: `gtm-p3gj3zzk-nthlo.lifetimely_demo.daily_summary` with comprehensive business data schema

### Database
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL for user management and session storage
- **Connection**: Environment-based configuration with connection pooling

### Authentication Services
- **Google Cloud**: Service account authentication for BigQuery access
- **Credentials**: Environment variable-based configuration for secure API access

### Development Tools
- **Replit Integration**: Development environment with runtime error handling and cartographer plugin
- **TypeScript**: Full type checking across frontend, backend, and shared schemas
- **ESBuild**: Production bundling for server-side code

### API Integrations
- **Marketing Platforms**: Google Ads and Meta Ads data integration through BigQuery
- **Analytics**: Customer segmentation (new vs returning), conversion tracking, ROAS calculations
- **Business Metrics**: Revenue, COGS, profit margins, customer acquisition costs (CAC), marketing efficiency ratio (MER)