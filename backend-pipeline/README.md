# Fastify Boilerplate

Boilerplate API siap pakai: Fastify 5 + TypeScript, arsitektur modular (routes → controller → service → repository), lengkap dengan auth JWT, Swagger, rate limit, logging, testing, dan Prisma + PostgreSQL.

## Fitur

- **Fastify 5** + TypeScript strict mode
- **Arsitektur modular** — tiap fitur punya folder sendiri di `src/modules/`
- **Auth JWT** — login, endpoint terproteksi via decorator `app.authenticate`
- **Swagger UI** — otomatis dari JSON Schema, tersedia di `/docs`
- **Validasi** — JSON Schema per-route (body, params, response)
- **Rate limit** — global, configurable via env
- **Security** — helmet, CORS configurable
- **Logging** — winston, one-liner berwarna di dev, JSON di production
- **Error handling** — global handler + custom error classes (`NotFoundError`, dll)
- **Testing** — Vitest + `app.inject()` (tanpa perlu server jalan)
- **Lint & format** — ESLint + Prettier
- **Database** — Prisma ORM + PostgreSQL
- **Docker** — multi-stage build, non-root user, healthcheck

## Struktur

```
src/
├── app.ts                  # buildApp(): plugin, hooks, routes
├── server.ts               # entrypoint: listen + graceful shutdown
├── config/
│   ├── env.ts              # validasi env (env-schema + typebox)
│   ├── logger.ts           # winston logger
│   ├── prisma.ts           # Prisma client
│   └── openapi.ts          # OpenAPI spec builder
├── common/
│   ├── errors.ts           # HttpError + subclass
│   ├── error-handler.ts    # global error handler
│   └── response.ts         # helper ok/created/noContent
├── types/
│   └── jwt.d.ts            # type augmentation @fastify/jwt
└── modules/
    ├── auth/               # login, me, authenticate decorator
    └── users/              # CRUD user + upload avatar
        ├── routes.ts
        ├── controller.ts
        ├── service.ts
        ├── repository.ts
        ├── schema.ts
        └── types.ts
```

## Prasyarat

- Node.js 20+
- PostgreSQL (contoh pakai Docker):

```bash
docker run -d --name postgres-global \
  -e POSTGRES_USER=user-postgres \
  -e POSTGRES_PASSWORD=rahasia123 \
  -e POSTGRES_DB=postgres \
  -p 5432:5432 postgres:16-alpine
```

## Setup

```bash
npm install
cp .env.example .env        # sesuaikan DATABASE_URL, JWT_SECRET, dll

npx prisma migrate dev      # buat tabel
npm run dev
```

Server jalan di `http://localhost:3000`, Swagger UI di `http://localhost:3000/docs`.

## Scripts

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Development dengan hot reload |
| `npm start` | Production |
| `npm test` | Jalankan test sekali |
| `npm run test:watch` | Test watch mode |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint + auto fix |
| `npm run format` | Prettier format |
| `npm run db:migrate` | Prisma migrate dev |
| `npm run db:studio` | Prisma Studio (GUI database) |

## Endpoint

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/api/health` | - | Health check |
| POST | `/api/auth/login` | - | Login, return JWT |
| GET | `/api/auth/me` | JWT | Payload token |
| GET | `/api/users` | - | List user |
| GET | `/api/users/me` | JWT | User yang sedang login |
| GET | `/api/users/:id` | - | Detail user |
| POST | `/api/users` | - | Buat user |
| PUT | `/api/users/:id` | - | Update user |
| DELETE | `/api/users/:id` | - | Hapus user |
| POST | `/api/users/avatar` | - | Upload file (multipart, max 10MB) |

## Menambah Module Baru

1. Buat folder `src/modules/products/`
2. Isi: `routes.ts`, `controller.ts`, `service.ts`, `repository.ts`, `schema.ts`, `types.ts`
3. Register di `src/app.ts`:

```typescript
await app.register(productRoutes, { prefix: "/api/products" });
```

Pola dependency satu arah: `routes → controller → service → repository`. Error dari service cukup `throw new NotFoundError()` — global handler yang mapping ke HTTP status.

## Docker

```bash
docker build -t fastify-boilerplate .
docker run -p 3000:3000 --env-file .env fastify-boilerplate
```

## Env Variables

Lihat `.env.example`. Yang penting:

| Variable | Default | Keterangan |
|---|---|---|
| `NODE_ENV` | development | development / production / test |
| `PORT` | 3000 | Port server |
| `DATABASE_URL` | - | Connection string PostgreSQL |
| `JWT_SECRET` | - | **Wajib diganti di production** |
| `SWAGGER_ENABLED` | true | Matikan di production |
| `CORS_ORIGIN` | * | Origin dipisah koma |

flowchart LR
    %% Client Layer
    subgraph Client [Client App]
        WEB[WEB]
        Mobile[Mobile]
    end

    %% Database Entities & Message Nodes
    ChatRoom["<b>chat room</b><br/>chat room id"]
    Chat["<b>chat</b><br/>chat id<br/>chat room id"]
    MsgUser(("message<br/><i>role user<br/>(message by user)</i>"))
    MsgAssistant(("message<br/><i>role assistant<br/>(message by assistant)</i>"))
    Chunk["<b>chunk</b><br/>chunk id"]
    ChatSource["<b>chat source</b><br/>source id<br/>chat id<br/>chunk id"]

    %% RAG Pipeline Steps
    Embed["embedding model → vector → search chunks"]
    Augmented["augmented (user prompt +<br/>text by relevant chunk)"]
    LLM["Generation by LLM<br/>Deepseek"]

    %% Flow Connections
    Client -->|message user| Chat
    Chat -->|message assistant| Client

    Chat --> ChatRoom
    Chat --> MsgUser
    MsgUser --> Embed

    Embed --> Chunk
    Chunk --> Embed

    Embed -->|"retrieved (top k chunks based on user prompt)"| ChatSource
    ChatSource --> Augmented
    Augmented --> LLM
    LLM --> MsgAssistant
    MsgAssistant --> Chat
