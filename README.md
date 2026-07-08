# Cornell Evaluation Dashboard

A real-time progress monitoring dashboard for the Cornell Evaluation sessions. Built with React, TanStack Start, TailwindCSS, and PostgreSQL.

## Features

- **Live Session Tracking**: Monitored progress across all participant evaluation stages (Training, Round 1, Round 2, Interview).
- **Interactive Visualizations**: Progress charts and overall completion distributions using Recharts.
- **Auto-Refreshing**: Dashboard refreshes data every 30 seconds automatically.
- **Robust SSR Wrapping**: Production-ready server-side rendering error handling.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+) or [Bun](https://bun.sh/) (v1.0+)
- A PostgreSQL database instance

---

## Local Setup

### 1. Install Dependencies

You can use either `bun` or `npm` to install the packages:

```bash
# Using bun (recommended - lockfile is present)
bun install

# Or using npm
npm install
```

### 2. Configure Environment Variables

1. Copy `.env.example` to create a `.env` file at the root:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and configure your PostgreSQL database connection:
   ```env
   DATABASE_URL="postgresql://<username>:<password>@<host>:<port>/<database>?sslmode=require"
   ```

### 3. Run the Development Server

Start the development server with hot-reloading:

```bash
# Using bun
bun dev

# Or using npm
npm run dev
```

The application will be running at [http://localhost:3000](http://localhost:3000) (or the port specified in the terminal).

### 4. Build for Production

To create a production-ready build:

```bash
# Using bun
bun run build

# Or using npm
npm run build
```

To run the built app in preview mode:

```bash
# Using bun
bun preview

# Or using npm
npm run preview
```

---

## Database Schema Requirement

The dashboard queries two tables from your database: `participant_sessions` and `interview_sessions`. Here is the structure they should conform to:

### 1. `participant_sessions` Table

Tracks participant progress through the stages.

```sql
CREATE TABLE participant_sessions (
    id SERIAL PRIMARY KEY,
    participant_id INTEGER NOT NULL,
    current_stage VARCHAR(50) NOT NULL, -- Expected values: 'training', 'round1', 'round2', 'interview', 'completed'
    training_submission_ids TEXT[],     -- Array of training submission references
    round1_submission_ids TEXT[],       -- Array of round 1 submission references
    round2_submission_ids TEXT[]        -- Array of round 2 submission references
);
```

> **Note:** The dashboard query excludes test entries and only analyzes rows where `participant_id > 7204`.

### 2. `interview_sessions` Table

Tracks the status of video/audio or structured interview sessions.

```sql
CREATE TABLE interview_sessions (
    id SERIAL PRIMARY KEY,
    participant_session_id INTEGER REFERENCES participant_sessions(id),
    status VARCHAR(50) NOT NULL         -- Expected values: 'PENDING', 'IN_PROGRESS', 'COMPLETED'
);
```
