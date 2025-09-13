# Overview

This is an AI-powered ticket support system built with React and Express. The application helps organizations manage customer support tickets using artificial intelligence to analyze, prioritize, and suggest solutions. It features role-based access control (user, moderator, admin), real-time notifications via WebSocket, and comprehensive analytics dashboards. The system automatically analyzes tickets for sentiment, priority, and escalation risk while providing AI-generated suggestions for resolution.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite for development and building
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: Context-based auth system with session management
- **Real-time Communication**: WebSocket integration for live updates
- **Theme System**: Built-in light/dark mode support

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Passport.js with local strategy and session-based auth
- **Session Storage**: PostgreSQL session store with connect-pg-simple
- **Password Security**: Crypto module with scrypt for hashing
- **Real-time Features**: WebSocket server for live notifications and updates
- **File Structure**: Separation of concerns with dedicated routes, storage, and service layers

## Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Provider**: Neon Database (@neondatabase/serverless)
- **Schema**: Three main entities:
  - Users (with roles and skills)
  - Tickets (with AI analysis fields like sentiment score, escalation risk)
  - Notifications (for real-time user alerts)
- **Features**: UUID primary keys, timestamp tracking, array fields for skills and attachments

## AI Integration
- **Provider**: OpenAI GPT-5 model for ticket analysis
- **Capabilities**: 
  - Automatic sentiment analysis (1-5 scale)
  - Priority classification (low/medium/high)
  - Escalation risk assessment
  - Solution suggestions and helpful notes
  - Related skills identification
- **Services**: Centralized AI service layer for ticket analysis and similar ticket detection

## Role-Based Access Control
- **User Roles**: Three-tier system (user, moderator, admin)
- **Permissions**: 
  - Users: Create and view own tickets
  - Moderators: View all tickets, access analytics
  - Admins: Full system access including user management
- **Route Protection**: Frontend and backend enforcement of role-based permissions

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL for persistent data storage
- **AI Service**: OpenAI API for intelligent ticket analysis
- **Email Service**: SendGrid integration for notifications (placeholder implementation)

## Development Tools
- **Build System**: Vite with ESBuild for optimized builds
- **Development Environment**: Replit-specific plugins for enhanced development experience
- **Code Quality**: TypeScript for type safety across the entire stack

## Key Libraries
- **Frontend**: React Query for server state, Wouter for routing, Radix UI for accessible components
- **Backend**: Passport.js for authentication, Drizzle ORM for database operations
- **Validation**: Zod for runtime type checking and form validation
- **WebSocket**: Native WebSocket implementation for real-time features
- **Charts**: Recharts for analytics visualizations

## Security & Performance
- **Session Management**: Express session with PostgreSQL store
- **Password Security**: Crypto scrypt with salt for password hashing
- **Environment Configuration**: Separate development and production builds
- **Error Handling**: Centralized error handling with user-friendly messages