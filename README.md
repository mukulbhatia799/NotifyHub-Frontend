# NotifyHub — Frontend

A real-time notification dashboard built with React 18 and Vite. Connects to the NotifyHub backend to publish events, manage subscriptions, and receive live push notifications via WebSocket.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| Styling | TailwindCSS 3 |
| Routing | React Router v6 |
| HTTP Client | Axios (with JWT interceptors) |
| Real-time | SockJS + STOMP (WebSocket) |
| Charts | Recharts |
| State | React Context API |

---

## Features

- **JWT Authentication** — Login / Register with access token + refresh token flow. Axios interceptor silently refreshes the token on 401 and replays queued requests.
- **Real-time Notifications** — WebSocket connection over SockJS/STOMP. Bell icon with unread badge updates live as events are delivered.
- **Dashboard** — Stat cards (total events, delivered, failed, active subscriptions) with a Recharts line chart showing activity over the last 7 days.
- **Publish Events** — Form to publish events with custom JSON payload, event type, tenant ID, and delivery channels.
- **Subscriptions** — Create and delete subscriptions per event type and channel (WEBSOCKET / EMAIL).
- **Event Logs** — Paginated event table with status badges and a slide-over detail panel showing payload and per-channel delivery logs.
- **Toast Notifications** — Context-based toast system for success/error feedback.
- **Skeleton Loading** — Animated placeholders while data loads.

---

## Project Structure

```
src/
├── api/                  # Axios instances and API calls
│   ├── axiosInstance.js  # Base instance with auth + refresh interceptors
│   ├── auth.js
│   ├── events.js
│   └── subscriptions.js
├── components/
│   ├── NotificationBell.jsx
│   ├── PrivateRoute.jsx
│   ├── Skeleton.jsx
│   └── Toast.jsx
├── context/
│   └── AuthContext.jsx   # User + token state, login/register/logout
├── hooks/
│   ├── useWebSocket.js   # SockJS + STOMP connection with auto token refresh
│   └── useNotifications.js
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── DashboardLayout.jsx
│   ├── DashboardOverview.jsx
│   ├── PublishEvent.jsx
│   ├── Subscriptions.jsx
│   └── EventLogs.jsx
└── utils/
    ├── tokenHelpers.js   # localStorage access/refresh token helpers
    └── formatters.js     # Date formatting, JSON pretty-print
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- NotifyHub backend running (see [NotifyHub-Backend](https://github.com/mukulbhatia799/NotifyHub-Backend))

### Installation

```bash
# Clone the repo
git clone https://github.com/mukulbhatia799/NotifyHub-Frontend.git
cd NotifyHub-Frontend

# Install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_WS_URL=http://localhost:8080/ws
```

For production, set these to your deployed backend URL.

### Run Locally

```bash
npm run dev
```

App runs at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

---

## Deployment (Vercel)

1. Push to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Set environment variables:
   - `VITE_API_BASE_URL` → your Railway backend URL
   - `VITE_WS_URL` → your Railway backend URL + `/ws`
4. Deploy — Vercel auto-detects Vite

---

## Pages

| Route | Description |
|---|---|
| `/login` | Login with email + password |
| `/register` | Create a new account |
| `/dashboard` | Stats overview + activity chart |
| `/dashboard/publish` | Publish a new notification event |
| `/dashboard/subscriptions` | Manage event subscriptions |
| `/dashboard/logs` | Browse and inspect event logs |
