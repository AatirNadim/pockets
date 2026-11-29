# Pockets

<p align="center">
  <img src="./assets/pockets-banner.svg" alt="Pockets — a small room for your people" width="100%" />
</p>

Pockets is a browser based collaboration prototype for small, temporary rooms. Participants can meet with audio/video, chat, and exchange files. Guests request entry and the room host approves each request.

## How a room works

```mermaid
flowchart LR
    BrowserA[Host browser] -->|WebSocket: room membership and signaling| Signal[Signaling server]
    BrowserB[Guest browser] -->|WebSocket: request and signaling| Signal
    BrowserA <-->|WebRTC peer connection: audio, video, chat, files| BrowserB
    Signal -->|Redis or memory: room metadata| Store[(Metadata store)]
```

The signaling service coordinates room membership and relays WebRTC offers, answers, and ICE candidates. After peers connect, audio, video, chat, and file bytes travel between browsers over WebRTC data/media channels. Redis, when configured, stores room metadata; it does not store files or restore live connections after a server restart. See [the architecture and feature flows](docs/README.md) for the full lifecycle and protocol overview.

## Repository guide

This checkout contains three pnpm workspace packages: the frontend, signaling server, and shared protocol. The landing experience is part of the frontend.

| Readme | Covers |
| --- | --- |
| [Architecture and feature flows](docs/README.md) | System boundaries, room admission, signaling, media, chat, file transfer, and operating limits |
| [Frontend](frontend/README.md) | Next.js app structure, room lifecycle, browser state, WebRTC, and frontend configuration |
| [Signaling server](server/README.md) | WebSocket protocol handling, room admission, persistence, lifecycle, and server configuration |
| [Shared protocol](shared/README.md) | Types and constants shared by the browser and signaling server |
| [Cloudflare keep-alive](cloudflare/README.md) | Scheduled health checks for the Render signaling service |
| [Local development and deployment](LOCAL_DEVELOPMENT.md) | Installation, environment variables, HTTPS, Docker Compose, and checks |

## Quick start

Requirements: Node.js 20+, Corepack with pnpm 9.15.0, and a browser with WebRTC, WebSocket, and data-channel support. Camera and microphone access is optional for joining; browsers require HTTPS (or localhost in development) to grant those permissions.

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
cp server/.env.example server/.env.local
cp frontend/.env.example frontend/.env.local
pnpm dev:server
```

In another terminal, from the repository root:

```bash
pnpm dev:frontend
```

Open `http://localhost:3000`. The frontend defaults to signaling at `localhost:8080`. For peer testing, the [local development guide](LOCAL_DEVELOPMENT.md) explains how to connect over a LAN IP, use an mDNS `.local` name with an optional Caddy HTTPS proxy, or use a development tunnel when LAN access is unavailable.

## Workspace commands

Run from the repository root:

| Command | Purpose |
| --- | --- |
| `pnpm dev:frontend` | Start Next.js collaboration app in development mode (`localhost:3000`) |
| `pnpm dev:server` | Start the signaling service with watch mode |
| `pnpm typecheck` | Typecheck each workspace package |
| `pnpm lint` | Lint the frontend |
| `pnpm test` | Run signaling service tests |
| `pnpm test:ui` | Run frontend tests |
| `pnpm build:server` / `pnpm build:frontend` | Build the server or frontend and shared package |

The root `dev:landing`, `build:landing`, and `start:landing` scripts still refer to a missing `landing` package. The root `build` includes `build:landing`, so use the package build commands above for this checkout.

## Product and deployment boundaries

- Rooms are temporary and support up to six participants, including pending guests.
- Media uses a full mesh of browser peer connections; connection count and network load grow as rooms get larger.
- The signaling server is designed as a single instance. Redis does not route WebSocket messages between replicas.
- ICE defaults to public STUN servers. Some networks require a separately operated TURN provider; Pockets can fetch short lived TURN credentials from a configured server side endpoint.
- In deployed environments, serve the app over HTTPS and configure its browser reachable signaling endpoint over WSS. HTTPS does not guarantee a direct peer route; TURN may be needed on restrictive networks.
- If camera or microphone access is denied or unavailable, the UI explains the issue and allows joining without the unavailable media. Chat and file sharing still require connected peer data channels.
- Chat can be sent to the whole room or selected connected participants. File transfer remains peer-to-peer and requested by recipients.
- The landing page has generated browser/app icons and generated Open Graph and Twitter preview images. Set `NEXT_PUBLIC_SITE_URL` to the canonical public origin for production metadata.
- WebRTC encrypts transport, but Pockets does not provide account identity verification or an additional application level end to end security layer.

For implementation details by package, start with the [architecture guide](docs/README.md), then follow its links to the frontend, server, and shared protocol READMEs.
