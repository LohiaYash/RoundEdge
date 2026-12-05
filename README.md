# RoundEdge — Interior Design & Business Management Platform

## Overview

RoundEdge is a full-stack interior design and business management platform developed to streamline customer engagement, lead management, project execution, and internal business operations.

The platform combines a modern, responsive customer-facing website with a centralized administrative dashboard, creating an integrated digital ecosystem for an interior design business.

Built using React, TypeScript, and Supabase, RoundEdge focuses on scalability, modular architecture, responsive design, and secure data management.

## Live Deployment

- **Website:** [roundedge.vercel.app](https://roundedge.vercel.app)
- **Admin Dashboard:** [roundedge.vercel.app/admin](https://roundedge.vercel.app/admin)

## Key Features

### Customer-Facing Website

- Modern and responsive user interface
- Interactive interior design portfolio
- Category-based project gallery with lightbox
- Multi-step interior design cost estimator
- Interactive before-and-after design comparison
- Service and company information
- Consultation and lead generation forms
- Customer journey visualization
- FAQ section
- Mobile-friendly navigation

### Administrative Dashboard

- Centralized business overview
- Lead management and sales pipeline
- Lead assignment and follow-up tracking
- Client relationship management
- Project management and progress tracking
- Vendor management
- Task assignment and monitoring
- Payment and invoice management
- Document and file management
- Email communication templates
- Secure administrative authentication

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Authorization | Row-Level Security (RLS) |
| File Storage | Supabase Storage |
| Deployment | Vercel |
| Version Control | Git & GitHub |

## System Architecture

```mermaid
flowchart TD
    A[Users] --> B[React + TypeScript Frontend]
    B --> C[Customer Website]
    B --> D[Admin Dashboard]
    C --> E[Supabase Backend]
    D --> E
    E --> F[PostgreSQL Database]
    E --> G[Authentication]
    E --> H[File Storage]
    F --> I[Row-Level Security]
```

The application follows a frontend and Backend-as-a-Service architecture, utilizing Supabase for database operations, authentication, authorization, and storage while maintaining a modular React frontend.

## Getting Started

### Prerequisites

Ensure the following are installed or available on your system:

- Node.js
- npm
- Git
- Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/LohiaYash/RoundEdge.git
cd RoundEdge
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory and configure the Supabase credentials.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Configure the required database schema, authentication settings, storage buckets, and Row-Level Security policies in Supabase.

Never commit private credentials or service-role keys to the repository.

### 4. Start the Development Server

```bash
npm run dev
```

Open the local development server in your browser:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

### 6. Preview the Production Build

```bash
npm run preview
```

## Security & Data Management

RoundEdge incorporates security mechanisms through Supabase, including:

- Authenticated administrative sessions
- PostgreSQL Row-Level Security policies
- Protected administrative routes
- Separation of public and administrative access
- Environment-based configuration
- Controlled database and storage access

## Engineering Highlights

- Component-based frontend architecture
- Type-safe application development using TypeScript
- Integration with cloud-based backend services
- Relational database management
- Responsive and reusable UI components
- Business workflow digitization
- Cloud deployment and version control
- Separation of customer-facing and administrative interfaces

## Future Enhancements

- Advanced business analytics and reporting
- Automated email and WhatsApp notifications
- Real-time project progress updates
- Integrated online payment gateway
- Automated invoice generation
- Inventory and procurement management
- AI-powered interior design recommendations
- Enhanced audit logging and activity tracking

## About RoundEdge

Established in 2013, RoundEdge began as a display unit operating from a single-room office. Over the years, it has evolved into an interior design and manufacturing business with its own 5,000 sq. ft. manufacturing facility equipped with automatic machinery.

This platform represents an initiative to digitize its business operations and deliver a seamless customer experience through modern technology.

## Developer

**Yash Lohia**

Computer Science and Technology Undergraduate | Software Developer

- GitHub: [LohiaYash](https://github.com/LohiaYash)

## Acknowledgements

- React
- TypeScript
- Vite
- Tailwind CSS
- Supabase
- PostgreSQL
- Vercel

---

**RoundEdge — Transforming interior design through technology.**
