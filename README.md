# RoseList

RoseList is a full-stack list management application designed to help users organize their tasks, create checklists, and manage everyday lists in a simple and customizable workspace.

**Live Demo:** [https://roselist.papsraps.workers.dev/](https://roselist.papsraps.workers.dev/)

## Features

- **Multiple List Types** — Create to-do lists, general lists, and checklists depending on your needs.
- **List and Item Management** — Create, edit, and delete lists and their individual items.
- **Task Organization** — Set due dates, assign priorities, and track task completion.
- **Drag and Drop** — Easily reorder items in general lists and checklists.
- **Guest Mode** — Use the application without creating an account, with data saved locally.
- **User Accounts** — Register and sign in to access your lists across different devices.
- **Customization** — Choose from eight different themes and personalize your display preferences.
- **Responsive Design** — Accessible on desktop, tablet, and mobile devices.

## Technologies Used

### Frontend

- React
- JavaScript
- HTML & CSS
- Vite

### Backend

- Cloudflare Workers
- Cloudflare D1 (SQLite)
- Prisma ORM

### Development Tools

- Git & GitHub
- npm
- Wrangler

## Project Structure

- `client/` — React frontend and user interface.
- `server/` — Original Node.js, Express, and PostgreSQL backend.
- `worker/` — Cloudflare Workers backend used in the current deployment.

## Deployment

RoseList is hosted on Cloudflare Workers, which serves both the frontend and backend API. Cloudflare D1 provides persistent database storage for registered users.

The application was originally developed using Node.js, Express, and PostgreSQL before being migrated to Cloudflare's serverless infrastructure.