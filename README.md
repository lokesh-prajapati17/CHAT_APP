<div align="center">

<img src="Client/public/logo.svg" alt="Talknest logo" width="96" />

# Talknest

A real-time chat app for people and groups, with a glass look in four themes.

Built with **MongoDB, Express 5, React 19 (Vite) and Node**, using **MUI** for the UI and **Socket.IO** for live updates.

<img src="docs/screenshots/chat.webp" alt="A chat in the Mint Gold theme, with photos, a reply, a PDF and a pinned message" width="100%" />

</div>

## Features

- **Chats:** one-to-one and group chats, read ticks, typing indicator, online status, unread counts, and older messages that load as you scroll.
- **Messages:** text formatting and lists, replies, emoji reactions, forward, star, pin, and delete for you or for everyone.
- **Files:** up to 10 photos, videos or files in one message, drag and drop, and previews for documents, spreadsheets, slides, audio and ZIP files.
- **Groups:** owner, admin and member roles, notices in the chat, and settings for who can send messages, edit the group and add members.
- **Finding things:** search chats and messages, filter by unread or groups, and see everything shared in a chat under media, links and docs.
- **Appearance:** four themes (Mint Gold, Lilac Coral, Ocean Amber, Champagne Emerald), each light and dark, plus accent colours, chat colours and wallpapers with a live preview.
- **Accounts:** live username check, "Remember me", and a profile with photo, about and phone number.
- **Every screen:** works on desktop and phone, and follows the device's "reduce motion" setting.

## Screenshots

The people and chats shown are made up.

| Group chat and group info (Ocean Amber, dark) | Appearance settings (Lilac Coral, light) |
| --- | --- |
| <img src="docs/screenshots/group.webp" alt="Group chat with the group info panel open" /> | <img src="docs/screenshots/appearance.webp" alt="Appearance settings with a live preview" /> |

| Chat (Champagne Emerald, dark) | Login (Mint Gold, dark) |
| --- | --- |
| <img src="docs/screenshots/dark.webp" alt="A chat in the dark Champagne Emerald theme" /> | <img src="docs/screenshots/login.webp" alt="Login page" /> |

<p align="center">
  <img src="docs/screenshots/phone-chats.webp" alt="Chat list on a phone" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-chat.webp" alt="A chat on a phone" width="260" />
</p>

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
├── utils/                  # ApiError, sendResponse, tokens, validators, profileImages
└── Routes/
    ├── index.js            # registers every module router
    └── modules/
        ├── Auth/               # register, login, refresh, logout; Session model
        ├── User/               # also validation.js: rules for the user's fields
        │   ├── index.js        # exports routes, controller, model
        │   ├── model.js
        │   ├── routes.js
        │   └── controller.js
        ├── Message/            # same layout, plus chat.js: works out if a chat is a person or a group
        └── Group/              # same layout: groups, members, roles and settings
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
| GET    | `/api/users/me/chats`            | `?search=&filter=` (`all`, `unread`, `favourites`, `groups`): people already chatted with and your groups, newest first. `favourites` is not built yet and is always empty |
| GET    | `/api/users/me/contacts`         | `?search=` (people to chat with)   |
| GET    | `/api/messages`                  | `?contactId=&before=&limit=`: one page, oldest first (30 by default, up to 100). `before` is a message id and gives the messages sent before it. Returns `{ messages, hasMore }`, and `pinned` on the first page |
| POST   | `/api/messages`                  | `{ to, text, formats?, replyTo? }` (`formats`: `[{ mark, from, to }]`, positions in the text); to attach files: multipart, field `files` (up to 10 in one message, 50 MB each, text optional) |
| POST   | `/api/messages/forward`          | `{ messageId, to: [chatId] }` (up to 5 chats) |
| PUT    | `/api/messages/read`             | `{ contactId }`                    |
| PUT    | `/api/messages/:id/reaction`     | `{ emoji }` (`null` removes it)    |
| PUT    | `/api/messages/:id/star`         | `{ starred }`                      |
| PUT    | `/api/messages/:id/pin`          | `{ pinned }`: shared by everyone in the chat, up to 3 (one more unpins the oldest) |
| DELETE | `/api/messages/:id`              | `?everyone=true` (own messages, first 5 minutes); without it, only for you |
| POST   | `/api/groups`                    | multipart: `name`, `description?`, `members` (JSON list of user ids), `image?` |
| PUT    | `/api/groups/:id`                | `{ name?, description?, settings?: { editInfo?, sendMessages?, addMembers? } }` (each setting: `all` or `admins`; only admins change settings) |
| PUT    | `/api/groups/:id/avatar`         | multipart, field `image`           |
| DELETE | `/api/groups/:id/avatar`         | removes the photo                  |
| POST   | `/api/groups/:id/members`        | `{ userIds }`                      |
| PUT    | `/api/groups/:id/members/:userId` | `{ role }`: `admin` or `member` (admins only, and never for the owner) |
| DELETE | `/api/groups/:id/members/:userId` | removes a member (admins only); your own id leaves the group |

In the messages API, `to` and `contactId` take a person's id or a group's id. A group has up to 256 members, a name of up to 100 characters and a description of up to 500.

### Authentication

- Login and register return a 15-minute access token and set an httpOnly `refreshToken` cookie. Only the cookie's hash is stored, in `Session`.
- `/api/users`, `/api/messages` and `/api/groups` need `Authorization: Bearer <token>`. `requireAuth` sets `req.userId`; never take the user id from the request.
- The client keeps the access token in memory (`services/session.js`). `ApiServices` adds and renews it; calls made before signing in pass `skipAuth: true`.
- "Remember me" keeps a login for 30 days after its last use. Without it, the cookie goes when the browser closes, or after 1 day unused.

### Live events

The client connects to Socket.IO with `auth: { token }` (the access token). Event names are in `Server/socket/index.js`.

| Event              | Sent to                    | When                                      |
| ------------------ | -------------------------- | ----------------------------------------- |
| `message:new`      | everyone else in the chat  | a message is sent or forwarded; group notices go to every member |
| `messages:read`    | the sender, or the other group members | messages are read             |
| `message:reaction` | everyone else in the chat  | a reaction is added, changed or removed   |
| `message:deleted`  | everyone else in the chat  | a message is deleted for everyone         |
| `messages:pins`    | everyone else in the chat  | a message is pinned or unpinned           |
| `group:updated`    | all members                | a group is created or changed             |
| `group:removed`    | the person who left or was removed | they are no longer in the group   |
| `typing`           | everyone else in the chat  | someone types. The client sends `{ to, typing }`, others get `{ chatId, from, typing }` |
| `users:online`     | everyone                   | someone comes online or goes offline (list of online user ids) |

## Client structure

```
Client/src/
├── main.jsx / App.jsx      # theme, auth provider, router, toasts
├── config/                 # API base URL, app name
├── context/                # AuthProvider, SettingsProvider
├── hooks/                  # useAuth, useSettings, useFileDrop, useDebounce, ...
├── routes/AppRoutes.jsx    # collects every module's utils/routes.js
├── services/
│   ├── ApiServices.js      # callGet, callPost, callPut, callDelete,
│   │                       # callFormdataPost, callFormdataPut
│   ├── session.js          # access token and refresh
│   ├── toastService.js     # success, info, warning, error, apiError
│   └── socketService.js
├── theme/                  # MUI theme: palettes.js (colours), glass.js (panels, frame),
│                           # tokens.js, motion.js, overrides/ (MUI components)
├── utils/                  # storage, helpers, settings, comingSoon, viewTransition
├── Components/
│   ├── atoms/              # AppButton, FormTextField, UserAvatar, SearchField, Icons, Loader, Logo, ...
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
    ├── Chat/                               # same layout, plus hooks/useChat.js, utils/chatReducer.js and utils/groups.js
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

- Shown in the app as "coming soon": Status, Communities, voice messages, the Favourites filter, muting notifications and disappearing messages.
- Forgot password and email verification are not built yet; both need an email provider.
