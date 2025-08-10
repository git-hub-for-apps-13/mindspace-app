# Mind Space - AI-Powered Mental Health Journaling Application

## Overview
Mind Space is an AI-powered mental health journaling application designed for individuals with bipolar disorder. It integrates traditional journaling with AI-driven insights, voice-to-text transcription, mood tracking, and habit formation. The application aims to help users monitor mental health patterns, receive personalized recommendations, and build consistent journaling habits, ultimately providing a supportive environment for managing bipolar disorder.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui, Radix UI
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **Database ORM**: Drizzle ORM
- **Authentication**: Session-based authentication (express-session)
- **API Pattern**: RESTful API

### Database
- **Primary Database**: PostgreSQL (Neon Database serverless)
- **Schema Management**: Drizzle migrations

### Core Features
- **Authentication System**: Secure session-based user authentication.
- **Journal Entry System**: Supports text and voice-to-text input with multilingual capabilities, rich text editing, and automatic saving.
- **AI Analysis Engine**: Utilizes OpenAI's GPT-4 for bipolar-specific mood pattern recognition, multilingual analysis, trend identification, and crisis detection with resource recommendations.
- **Mood Tracking & Analytics**: 1-10 mood assessment scale, long-term trend analysis, visual analytics (charts/graphs), and theme analysis of journal content.
- **Habit Tracking System**: Tracks journaling streaks, includes a visual habit calendar, customizable goals, and notifications for consistency. Comprehensive tracking for Food Intake (with macronutrient analysis), Medications, Water Intake, Sleep Quality, and Exercise/Activity.
- **Search & Discovery**: Advanced full-text search with filters, AI-powered topic extraction, and content organization.
- **Comprehensive Data Tracking**: Unified visualization of all six tracking categories (Journal Mood, Food/Nutrition, Water Intake, Medication Adherence, Sleep Quality, Exercise/Activity) on a single graph for pattern analysis.
- **Shareable Reports**: Generated PDF reports with journal data, mood trends, AI analysis, and habit tracking summaries formatted for healthcare providers.
- **Multilingual Support**: Comprehensive translation system supporting 24+ languages, applied across the entire user interface.
- **Crisis Support**: Dedicated page with emergency procedures, hotlines, professional resources, and prevention tools.
- **Community and Resources**: Curated list of websites, books, podcasts, and social media channels for bipolar disorder support.
- **DBT & Goal Setting**: Information on Dialectical Behavior Therapy, core skills, and goal-setting strategies tailored for bipolar disorder management.
- **Subscription Service**: Free trial and premium plan with Stripe integration for full application access.

### UI/UX Decisions
- Consistent color schemes (e.g., blue for journaling, red for food, turquoise for water, black for medication, green for sleep, purple for exercise).
- Professional design with clear hierarchy and intuitive navigation.
- Accessible icons and visual elements for feature representation.

## External Dependencies

### AI Services
- **OpenAI API**: For GPT-4 powered journal analysis and insights.
- **Web Speech API**: Browser-native speech recognition for voice-to-text.

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting.

### Authentication
- **Express Session**: For server-side session management.
- **BCrypt**: For secure password hashing.

### Payment Processing
- **Stripe**: For subscription management and payment processing.

### Development & Build Tools
- **Vite**: Frontend build tool.
- **TypeScript**: For type-safe development.
- **Drizzle Kit**: For database migration and schema management.