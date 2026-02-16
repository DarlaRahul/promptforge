# PromptForge AI Studio

A premium, AI-powered prompt engineering and product management studio. Built with React, Vite, Tailwind CSS, and Supabase.

## Features

- **Prompt Optimizer**: Enhance any prompt using advanced AI techniques.
- **PRD Generator**: Generate comprehensive Product Requirements Documents from simple descriptions.
- **Template Library**: Curated collection of high-quality prompts for various use cases.
- **Modern UI**: Full glassmorphism design, animated backgrounds, and dark mode support.

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui, Framer Motion
- **Backend**: Supabase (Auth, Database, Edge Functions)
- **AI**: OpenAI (`gpt-4o-mini`) via Supabase Edge Functions

## Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- A Supabase project

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd promptforge-ai-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
   ```

4. **Configure Backend Function**
   The project uses a Supabase Edge Function (`ai-proxy`) to communicate with OpenAI.
   - Deploy the function to your Supabase project.
   - Set the `OPENAI_API_KEY` secret in your Supabase dashboard (Edge Functions -> Secrets).

5. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:8080](http://localhost:8080) in your browser.

## Project Structure

- `/src`
  - `/components`: Reusable UI components
  - `/pages`: Application routes/pages
  - `/lib`: Utility functions and AI stream logic
  - `/integrations`: Supabase client configuration
- `/supabase`: Edge functions and database config

## License

MIT
