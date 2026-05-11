# SneekSphere Client (Frontend)

This is the React frontend for the SneekSphere e-commerce application. It is built using [Vite](https://vitejs.dev/), [Tailwind CSS](https://tailwindcss.com/), and [shadcn/ui](https://ui.shadcn.com/) to deliver a premium, fast, and fully responsive user experience. 

## Prerequisites
- **Node.js** (v18+)

## Setup Instructions

1. **Install Dependencies**
   Run the following command in this directory:
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file in the root of the `sneeksphere-client` directory:
   ```env
   VITE_API_BASE_URL="http://localhost:3000/api"
   ```

3. **Product Images**
   Ensure your product images (e.g., `SAMBA.png`, `AJ1MS.png`) are located inside the `public/` directory so they correspond with the database image URLs.

4. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The Vite dev server should now be running locally, typically on `http://localhost:5173`.

## Architecture & Design
- **Routing**: Uses `react-router-dom` with a mix of public routes, nested authenticated user routes, and protected admin routes.
- **State Management**: React Context (`CartContext`, `AuthContext`) is used to maintain global state securely without Redux overhead.
- **Data Fetching**: Custom global `fetcher.js` interceptor handles automatic token refreshing natively upon receiving 401 Unauthorized responses.
- **Styling**: `shadcn/ui` powers the design system using utility-first classes, heavily optimized for both light and dark mode configurations.

## Build for Production
To build the static assets for deployment:
```bash
npm run build
```
You can then preview the built bundle locally:
```bash
npm run preview
```
