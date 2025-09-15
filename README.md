# EventDesk

A modern event management application built with a monorepo architecture.

## Project Status

**Current Build Status:** Development  
**Active Components:** Web application  
**Architecture:** Monorepo template provided by next-forge
**Production-grade Turborepo template for Next.js apps.**

## What is next-forge?

[next-forge](https://github.com/vercel/next-forge) is a [Next.js](https://nextjs.org/) project boilerplate for modern web application. It is designed to be a comprehensive starting point for new apps, providing a solid, opinionated foundation with a minimal amount of configuration.

## Prerequisites

- Node.js (>20.18.0)
- pnpm package manager
- Access to configured Neon database
- Stripe account for payment processing

## Project Structure

```
eventdesk/
├── apps/
│   └── web/                 # Main web application
├── packages/
│   ├── database/           # Prisma database package
│   └── cms/                # BaseHub CMS package
└── package.json
```

## Environment Configuration

The application requires several environment files to be configured:

### Required Environment Files

1. **Apps Configuration**
   - Copy `.env.local` files into each app directory
   - Ensure all Stripe configuration values are populated
   - Verify no environment variables are left empty

2. **Database Package** (`packages/database/`)
   - Create `.env` file with database connection strings

3. **CMS Package** (`packages/cms/`)
   - Create `.env.local` file with BaseHub configuration

## Installation & Setup

### 1. Install Dependencies

```bash
pnpm install
```
> **Note:** It is important to install the pre-rerequisites obligated by [next-forge](https://www.next-forge.com/docs/setup/prerequisites).

### 2. Environment Setup

Configure all required environment files as specified in the Environment Configuration section.

**Important:** Pay special attention to Stripe configuration details and ensure no values are left empty.

### 3. Database Setup

```bash
cd packages/database
npx prisma generate
```

> **Note:** Do not run `prisma db push` if the Neon database already contains the data models or data.

### 4. CMS Setup

```bash
cd packages/cms
basehub dev
```

### 5. Build Application

Return to the root directory and build the project:

```bash
cd ../..  # Return to root
pnpm run build
```

## Development

### Start Development Servers

```bash
pnpm run dev
```

This command will start all development servers concurrently.

## Technology Stack

- **Package Manager:** pnpm
- **Database:** Prisma with Neon PostgreSQL
- **CMS:** BaseHub
- **Payments:** Stripe
- **Architecture:** Monorepo structure

## Database

The application uses Prisma as the ORM with a Neon PostgreSQL database. The database schema and migrations are managed through the `packages/database` package.

## Payment Processing

Stripe integration is configured for payment processing. Ensure all Stripe environment variables are properly configured in the application environment files.

## Contributing

1. Ensure all environment variables are properly configured
2. Follow the installation steps exactly as specified
3. Run the build process to verify setup before making changes
4. Test locally using `pnpm run dev`

## Support

For build issues, verify that:
- All environment files are present and properly configured
- Stripe configuration is complete
- Database connection is established
- BaseHub CMS is properly initialized

---

**License:** [Add your license here]  
**Version:** [Add version here]