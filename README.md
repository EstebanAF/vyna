# Vyna

A React Native (Expo) video-call app built on [Daily](https://www.daily.co/) (WebRTC). You can create or join a room by name, see and manage existing rooms, and talk with camera and microphone controls. A small Express API sits between the app and the Daily REST API, so the Daily API key never ships inside the app.

> I built this project to learn real-time video in React Native: WebRTC native modules, Expo config plugins and the Daily SDK. It is a learning project, not a production app; see [Next steps](#next-steps) for what I would change before shipping it.

## Features

- **Join or create a room**: type a room name. The API returns the existing room, or creates it if it does not exist yet.
- **Room list**: lists the account's rooms with pull-to-refresh, and lets you join or delete a room.
- **In the call**: participant video tiles, screen-share detection, camera and microphone toggles, switch between front and back cameras, pick the camera and audio device, copy the room link, and leave the call.
- **Call state**: a reducer driven by Daily events (participants changing, camera or microphone errors, fatal errors).
- **Permissions**: camera and microphone permission flow for Android and iOS before joining.

## Tech stack

| Layer | Tools |
|---|---|
| App | React Native 0.81, Expo SDK 54, Expo Router 6 (dynamic `[roomID]` route), React 19 |
| Video | @daily-co/react-native-daily-js, @daily-co/react-native-webrtc, Expo config plugins for WebRTC and Daily |
| Styling | NativeWind (Tailwind CSS for React Native) |
| Other | react-native-dropdown-picker (device selection), @react-native-clipboard/clipboard |
| API | Node.js, Express 5, cors, morgan, deployed on Vercel. The API lives in a separate private repository |
| Build | EAS Build, ESLint, Prettier |

## How it works

```
App (Expo)  ──►  Express API (Vercel)  ──►  Daily REST API
                 holds the Daily API key
App  ◄──── room URL ────┘
App  ──── WebRTC media ───►  Daily
```

```
app/(tabs)/index.jsx      Room name input, permissions and room list
app/(tabs)/[roomID].jsx   Fetches the room URL from the API and opens the call
components/daily/         Call object context, call state reducer, tiles, tray, device pickers
lib/api.js                API client for rooms and join URLs
```

API endpoints used by the app:

| Method | Path | Purpose |
|---|---|---|
| GET | `/video-call/:id` | Get a room, or create it if it does not exist |
| GET | `/rooms/urls?limit=` | List room URLs |
| DELETE | `/rooms/:name` | Delete a room |

## Run it locally

```bash
npm install
npx expo prebuild
npx expo run:ios      # or: npx expo run:android
```

WebRTC uses native modules, so the app needs a development or EAS build. It does not run in Expo Go.

## Next steps

- Add user accounts and require authentication on the API before rooms can be created or deleted.
- Use Daily meeting tokens so only invited users can join a room.
- Move the code to TypeScript and add tests for the call state reducer.
