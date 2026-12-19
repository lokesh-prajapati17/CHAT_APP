# E-chat — MERN Chat App

Real-time one-to-one chat built with **MongoDB, Express 5, React 19 (Vite) and Node**, using **MUI** for the UI and **Socket.IO** for live messages.

## Quick start

Requirements: Node 22+ and a running MongoDB.

```bash
# 1. API server  →  http://localhost:8000
cd Server
cp .env.example .env      # adjust if needed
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
| `Client/.env` | `VITE_API_URL` | `http://localhost:8000`               |

## Server structure

```
Server/
├── server.js               # entry: connects DB, creates HTTP + Socket.IO server
├── app.js                  # express app: middleware, /uploads, mounts Routes at /api
├── config/                 # env config + MongoDB connection
├── middlewares/            # errorHandler, upload (multer)
├── socket/                 # Socket.IO setup and event names
├── utils/                  # ApiError, sendResponse, validators
├── uploads/                # uploaded avatars (served at /uploads)
└── Routes/
    ├── index.js            # registers every module router
    └── modules/
        ├── User/
        │   ├── index.js        # exports routes, controller, model
        │   ├── model.js
        │   ├── routes.js
        │   └── controller.js
        └── Message/            # same layout
```

**Adding a module:** create `Routes/modules/<Name>/{model,controller,routes,index}.js`, then add one line in `Routes/index.js`.

Every response has the same shape: `{ success, message, data }`. Errors return `{ success: false, message }` with the right status code.

### API

| Method | Endpoint                         | Body / query                       |
| ------ | -------------------------------- | ---------------------------------- |
| POST   | `/api/users/register`            | `{ username, email, password }`    |
| POST   | `/api/users/login`               | `{ username, password }`           |
| GET    | `/api/users/:id`                 |                                    |
| PUT    | `/api/users/:id`                 | `{ username?, email? }`            |
| PUT    | `/api/users/:id/avatar`          | multipart, field `image`           |
| PUT    | `/api/users/:id/settings`        | `{ appearance: { mode?, chatColor?, wallpaper? } }` |
| GET    | `/api/users/:id/contacts`        | `?search=`                         |
| GET    | `/api/messages`                  | `?from=&to=`                       |
| POST   | `/api/messages`                  | `{ from, to, text }`               |
| PUT    | `/api/messages/read`             | `{ userId, contactId }`            |

Socket.IO: the client connects with `auth: { userId }`, and the server emits `message:new` to the receiver, `messages:read` to the sender when their messages are read, and `users:online` (list of online user ids) to everyone.

## Client structure

```
Client/src/
├── main.jsx / App.jsx      # theme, auth provider, router, toasts
├── config/                 # API base URL, app name
├── context/ + hooks/       # AuthProvider + useAuth(), SettingsProvider + useSettings()
├── routes/AppRoutes.jsx    # collects every module's utils/routes.js
├── services/
│   ├── axiosService.js     # configured axios instance + interceptors
│   ├── ApiServices.js      # callGet, callPost, callPut, callDelete,
│   │                       # callFormdataPost, callFormdataPut
│   └── socketService.js
├── theme/                  # MUI theme
├── utils/                  # storage, helpers
├── Components/
│   ├── atoms/              # AppButton, FormTextField, UserAvatar, Loader, Logo
│   └── common/             # MainLayout, SplitLayout, NavRail, OptionPicker, ImagePicker, route guards, ...
└── Pages/
    ├── User/
    │   ├── Login.jsx, Register.jsx         # module pages
    │   ├── molecules/                      # AuthCard, AvatarPicker, ...
    │   ├── utils/routes.js                 # this module's routes
    │   └── Services/
    │       ├── constants.js                # paths, validation schemas, defaults
    │       ├── urlHelper.js                # API endpoints of this module
    │       └── userApiServices.js          # API calls (via ApiServices)
    ├── Chat/                               # same layout (Chat.jsx, molecules/, ...)
    └── Settings/                           # same layout; pages listed in utils/sections.js
```

**Adding a page module:** create `Pages/<Name>/` with the layout above, export a route array from `utils/routes.js` (`{ path, Component, access: "guest" | "private" | "public" }`), and add it to `moduleRoutes` in `routes/AppRoutes.jsx`.

### Settings

Settings are stored on the user as `settings.<group>.<name>`. Change them with `updateSettings({ appearance: { mode: "dark" } })` from `useSettings()`.

- **New chat color or wallpaper:** add an entry to `chatColors` or `wallpapers` in `theme/tokens.js`.
- **New setting:** add the field and default in the server's `User/model.js` and in `utils/settings.js`, then its section in `Pages/Settings/utils/sections.js`.

### ApiServices

Every API call goes through `ApiServices`:

- resolves with the server's `data` payload (pass `{ rawResponse: true }` in the config to get the full axios response)
- throws an `ApiError` with a readable `message`, plus `status`, `data`, `isCanceled` and `isNetworkError`
- `callFormdata*` accept a `FormData` or a plain object (files, arrays, values)
- accepts any axios config, such as `signal` for cancellation or `onUploadProgress`

```js
const user = await ApiServices.callPost("/users/login", { username, password });
const contacts = await ApiServices.callGet(`/users/${id}/contacts`, { search: "bo" });
await ApiServices.callFormdataPut(`/users/${id}/avatar`, { image: file });
```

## Notes / next steps

- There is **no token-based auth yet**: the API trusts the user id the client sends. Adding JWT (issued on login, checked by middleware, attached in `axiosService`'s request interceptor) is the main thing to do before deploying.
