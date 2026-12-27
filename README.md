# Talknest — MERN Chat App

Real-time one-to-one chat built with **MongoDB, Express 5, React 19 (Vite) and Node**, using **MUI** for the UI and **Socket.IO** for live messages.

## Quick start

Requirements: Node 22+ and a running MongoDB.

```bash
# 1. API server  →  http://localhost:8000
cd Server
cp .env.example .env      # then set JWT_SECRET (openssl rand -hex 32)
npm install
npm run dev

# 2. Client      →  http://localhost:5173
cd Client
cp .env.example .env
npm install
npm run dev
```

> **macOS:** port 5000 and 7000 are taken by AirPlay Receiver, which is why the API uses port **8000**.

### Environment variables

| File          | Variable       | Default                               |
| ------------- | -------------- | ------------------------------------- |
| `Server/.env` | `PORT`         | `8000`                                |
|               | `MONGO_URL`    | `mongodb://localhost:27017/chat_app`  |
|               | `CLIENT_URL`   | `http://localhost:5173` (comma-separated list allowed) |
|               | `JWT_SECRET`   | required, signs login tokens          |
|               | `COOKIE_SAME_SITE` | `lax`; use `none` (HTTPS) when client and API are on different sites |
|               | `TRUST_PROXY`  | `0`; number of reverse proxies in front of the API |
| `Client/.env` | `VITE_API_URL` | `http://localhost:8000`               |

## Server structure

```
Server/
├── server.js               # entry: connects DB, creates HTTP + Socket.IO server
├── app.js                  # express app: middleware, /uploads, mounts Routes at /api
├── config/                 # env config + MongoDB connection
├── middlewares/            # requireAuth, rateLimiters, errorHandler, upload (multer)
├── socket/                 # Socket.IO setup and event names
├── utils/                  # ApiError, sendResponse, tokens, validators
└── Routes/
    ├── index.js            # registers every module router
    └── modules/
        ├── Auth/               # register, login, refresh, logout; Session model
        ├── User/               # also validation.js: rules for the user's fields
        │   ├── index.js        # exports routes, controller, model
        │   ├── model.js
        │   ├── routes.js
        │   └── controller.js
        └── Message/            # same layout
```

Uploads are saved next to `Server/`. The folders are created on start and are not committed:

```
Uploads-Images/
├── profiles/               # avatars, served at /uploads
└── chats/                  # served at /uploads/chats
    ├── images/             # JPG, PNG, WebP, GIF
    ├── videos/             # MP4, WebM, MOV
    └── files/              # everything else, always sent as a download
```

**Adding a module:** create `Routes/modules/<Name>/{model,controller,routes,index}.js`, then add one line in `Routes/index.js`.

Every response has the same shape: `{ success, message, data }`. Errors return `{ success: false, message, errors? }` with the right status code; `errors` has one message per invalid form field.

### API

| Method | Endpoint                         | Body / query                       |
| ------ | -------------------------------- | ---------------------------------- |
| POST   | `/api/auth/register`             | `{ fullName, username, email, password }` |
| POST   | `/api/auth/login`                | `{ identifier, password, remember? }` (identifier: username or email) |
| POST   | `/api/auth/refresh`              | uses the cookie                    |
| POST   | `/api/auth/logout`               | uses the cookie                    |
| GET    | `/api/auth/username-available`   | `?username=`                       |
| PUT    | `/api/users/me`                  | `{ fullName?, username?, email?, about?, phone? }` (empty `about` or `phone` clears it) |
| PUT    | `/api/users/me/avatar`           | multipart, field `image`           |
| DELETE | `/api/users/me/avatar`           | removes the photo                  |
| PUT    | `/api/users/me/settings`         | `{ appearance: { mode?, theme?, accent?, chatColor?, wallpaper? } }` |
| GET    | `/api/users/me/chats`            | `?search=&filter=` (`all`, `unread`, `favourites`, `groups`): people already chatted with, newest first |
| GET    | `/api/users/me/contacts`         | `?search=` (people to chat with)   |
| GET    | `/api/messages`                  | `?contactId=`                      |
| POST   | `/api/messages`                  | `{ to, text, formats?, replyTo? }` (`formats`: `[{ mark, from, to }]`, positions in the text); to attach files: multipart, field `files` (up to 10 in one message, 50 MB each, text optional) |
| POST   | `/api/messages/forward`          | `{ messageId, to: [userId] }` (up to 5) |
| PUT    | `/api/messages/read`             | `{ contactId }`                    |
| PUT    | `/api/messages/:id/reaction`     | `{ emoji }` (`null` removes it)    |
| PUT    | `/api/messages/:id/star`         | `{ starred }`                      |
| DELETE | `/api/messages/:id`              | `?everyone=true` (own messages, first 5 minutes); without it, only for you |

### Authentication

- Login and register return a 15-minute access token and set an httpOnly `refreshToken` cookie. Only the cookie's hash is stored, in `Session`.
- `/api/users` and `/api/messages` need `Authorization: Bearer <token>`. `requireAuth` sets `req.userId`; never take the user id from the request.
- The client keeps the access token in memory (`services/session.js`). `ApiServices` adds and renews it; calls made before signing in pass `skipAuth: true`.
- "Remember me" keeps a login for 30 days after its last use. Without it, the cookie goes when the browser closes, or after 1 day unused.

Socket.IO: the client connects with `auth: { token }` (the access token), and the server emits `message:new` to the receiver, `messages:read` to the sender when their messages are read, `message:reaction` to the other person, `message:deleted` to the receiver when a message is deleted for everyone, and `users:online` (list of online user ids) to everyone.

## Client structure

```
Client/src/
├── main.jsx / App.jsx      # theme, auth provider, router, toasts
├── config/                 # API base URL, app name
├── context/ + hooks/       # AuthProvider + useAuth(), SettingsProvider + useSettings()
├── routes/AppRoutes.jsx    # collects every module's utils/routes.js
├── services/
│   ├── ApiServices.js      # callGet, callPost, callPut, callDelete,
│   │                       # callFormdataPost, callFormdataPut
│   ├── session.js          # access token and refresh
│   ├── toastService.js     # success, info, warning, error, apiError
│   └── socketService.js
├── theme/                  # MUI theme: palettes.js (colours), glass.js (panels, frame), tokens.js
├── utils/                  # storage, helpers
├── Components/
│   ├── atoms/              # AppButton, FormTextField, UserAvatar, Loader, Logo
│   └── common/             # MainLayout, SplitLayout, NavRail, OptionPicker, ImagePicker, route guards, ...
└── Pages/
    ├── User/
    │   ├── Login.jsx, Register.jsx         # module pages
    │   ├── molecules/                      # AuthCard, PhotoField, ...
    │   ├── utils/routes.js                 # this module's routes
    │   └── Services/
    │       ├── constants.js                # paths, validation schemas, defaults
    │       ├── urlHelper.js                # API endpoints of this module
    │       └── userApiServices.js          # API calls (via ApiServices)
    ├── Chat/                               # same layout, plus hooks/useChat.js and utils/chatReducer.js
    └── Settings/                           # same layout; pages listed in utils/sections.js
```

**Adding a page module:** create `Pages/<Name>/` with the layout above, export a route array from `utils/routes.js` (`{ path, Component, access: "guest" | "private" | "public" }`), and add it to `moduleRoutes` in `routes/AppRoutes.jsx`.

### Settings

Settings are stored on the user as `settings.<group>.<name>`. Change them with `updateSettings({ appearance: { mode: "dark" } })` from `useSettings()`.

- **New theme or accent:** add an entry to `themes` in `theme/palettes.js`, with a dark and a light version, then to `accents` to offer another button colour in every theme.
- **New chat color or wallpaper:** add an entry to `chatColors` or `wallpapers` in `theme/tokens.js`.
- **Glass look:** panels, edges and blur are in `theme/glass.js`; use a part in `sx` as `(theme) => theme.glass.float`.
- **New setting:** add the field and default in the server's `User/model.js` and in `utils/settings.js`, then its section in `Pages/Settings/utils/sections.js`.

### Animations

Built with [Motion](https://motion.dev) (the new name of Framer Motion). Timings and entrances live in `theme/motion.js`; `App.jsx` applies them and follows the device's "reduce motion" setting. Reuse these from `Components/atoms`:

- `<Reveal from="below">`: animates content in (`fade`, `below`, `left`, `right`, `small`).
- `<Expand open={...}>`: opens and closes content by height.
- `<ActivePill group="...">`: highlight that slides to the selected item.

### Toasts

Show toasts only through `services/toastService.js`; `Components/common/ToastHost.jsx` controls how they look.

```js
toastService.success("Profile updated");
toastService.warning("You can add it any time in Settings.", { title: "Photo could not be uploaded" });
toastService.apiError(error, { title: "Message not sent" }); // for failed API calls; skips cancelled ones
```

Also `info`, `error` and `dismiss(id)`. Options: `title`, `duration` (ms, or `false` to stay) and `id` (same id replaces the toast on screen).

### ApiServices

Every API call goes through `ApiServices`:

- resolves with the server's `data` payload
- throws an `ApiError` with a readable `message`, plus `status` and `isCanceled`
- `callFormdata*` accept a plain object or a `FormData`
- accepts any axios config, such as `signal` for cancellation or `onUploadProgress`

```js
const user = await ApiServices.callPost("/auth/login", { identifier, password }, { skipAuth: true });
const users = await ApiServices.callGet("/users/me/contacts", { search: "bo" });
await ApiServices.callFormdataPut("/users/me/avatar", { image: file });
```

## Notes / next steps

- Forgot password and email verification are not built yet; both need an email provider.
