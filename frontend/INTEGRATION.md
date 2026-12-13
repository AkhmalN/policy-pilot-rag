# Integrasi Frontend ↔ Backend Pipeline

Panduan menghubungkan frontend (React + Vite, lihat [src/App.tsx](src/App.tsx)) ke backend-pipeline (Fastify, port `3000`). Auth & users **diabaikan** sesuai kebutuhan.

## 1. Konfigurasi Dasar

Backend berjalan di `http://localhost:3000` (lihat `backend-pipeline/.env`, `PORT=3000`). CORS sudah terbuka (`CORS_ORIGIN=*`).

Buat file `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Buat API client sederhana, misal `src/lib/api.ts`:

```ts
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api";

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, init);
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.error ?? json.message ?? `HTTP ${res.status}`);
  }
  return json.data as T;
}
```

> Semua response REST memakai envelope: `{ success, message, data }` (lihat `backend-pipeline/src/common/response.ts`).

## 2. Endpoint yang Dipakai

### a. Health check

```
GET /api/health
→ { status: "ok", version, env }
```

### b. Upload dokumen (PDF)

```
POST /api/documents/upload/single
Content-Type: multipart/form-data
field name: file (sesuaikan dengan req.file() di controller)
```

- Maksimal **10 MB** (limit multipart backend). Rate limit 5 request/menit.
- Response `201`: `{ message: "Upload berhasil" }` — **tidak ada `data`**.
- Setelah upload, dokumen masuk queue worker: status `UPLOADED → PROCESSING → INDEXED | FAILED`.

```ts
export async function uploadDocument(file: File) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/documents/upload/single`, {
    method: "POST",
    body: form, // jangan set Content-Type manual, biarkan browser set boundary
  });
  if (!res.ok) throw new Error((await res.json()).message);
}
```

### c. List dokumen

```
GET /api/documents/list?page=1&size=10&orderBy=desc
```

`page` & `size` **wajib** (schema querystring), `orderBy` = `asc | desc`.

```ts
export type DocumentStatus = "UPLOADED" | "PROCESSING" | "INDEXED" | "FAILED";

export interface DocumentItem {
  id: string;
  filename: string;
  mimetype: string;
  size: number | null;
  s3Key: string;
  location: string;
  thumbnailKey: string | null;
  status: DocumentStatus;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentList {
  data: DocumentItem[];
  meta: { currentPage: number; pageSize: number; totalItems: number; totalPages: number };
}

export const listDocuments = (page = 1, size = 10, orderBy: "asc" | "desc" = "desc") =>
  apiFetch<DocumentList>(`/documents/list?page=${page}&size=${size}&orderBy=${orderBy}`);
```

### d. Detail dokumen

```
GET /api/documents/detail/:id
```

`thumbnailKey` pada response detail adalah **presigned URL** (bukan S3 key) yang bisa langsung dipakai di `<img src>`.

```ts
export const getDocument = (id: string) =>
  apiFetch<DocumentItem>(`/documents/detail/${id}`);
```

### e. Chat (SSE streaming)

```
POST /api/chats/send
Content-Type: application/json
Body: { title?: string, message: string, role?: "USER" | "ASSISTANT" }
```

Response berupa **Server-Sent Events** (`text/event-stream`), bukan JSON. Urutan event:

| Event        | Data                                              | Keterangan                                  |
| ------------ | ------------------------------------------------- | ------------------------------------------- |
| `room`       | `{ roomId }`                                      | Chat room baru dibuat (title default UUID)  |
| `analyzing`  | `{ status: "started" }`                           | Retrieval dimulai                           |
| `analyzing`  | `{ status: "completed", sources: [...] }`         | `sources` = `{ chunkId, docId, score }[]`   |
| `generation` | `{ status: "started" }`                           | LLM mulai generate                          |
| `token`      | `{ token }`                                       | Satu token jawaban (kirim berulang)         |
| `generation` | `{ status: "completed" }`                         | Selesai generate                            |
| `done`       | `{}`                                              | Stream selesai                              |
| `error`      | `{ message }`                                     | Terjadi error                               |

Implementasi dengan `fetch` + ReadableStream (lebih fleksibel daripada `EventSource` karena butuh POST):

```ts
export interface ChatSource {
  chunkId: string;
  docId: string;
  score: number;
}

export async function sendChat(
  message: string,
  handlers: {
    onRoom?: (roomId: string) => void;
    onAnalyzing?: (status: string, sources?: ChatSource[]) => void;
    onToken?: (token: string) => void;
    onGeneration?: (status: string) => void;
    onDone?: () => void;
    onError?: (message: string) => void;
  },
) {
  const res = await fetch(`${BASE_URL}/chats/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, role: "USER" }),
  });
  if (!res.body) throw new Error("Stream tidak tersedia");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE dipisah oleh baris kosong ganda
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const raw of events) {
      const event = raw.match(/^event: (.+)$/m)?.[1];
      const dataRaw = raw.match(/^data: (.+)$/m)?.[1];
      if (!event || !dataRaw) continue;
      const data = JSON.parse(dataRaw);

      switch (event) {
        case "room": handlers.onRoom?.(data.roomId); break;
        case "analyzing": handlers.onAnalyzing?.(data.status, data.sources); break;
        case "token": handlers.onToken?.(data.token); break;
        case "generation": handlers.onGeneration?.(data.status); break;
        case "done": handlers.onDone?.(); break;
        case "error": handlers.onError?.(data.message); break;
      }
    }
  }
}
```

## 3. Wiring ke Komponen di App.tsx

Pemetaan komponen [src/App.tsx](src/App.tsx) → endpoint:

| Komponen           | Sumber data                                                                 |
| ------------------ | --------------------------------------------------------------------------- |
| `Sidebar`          | `GET /documents/list` (daftar dokumen, pagination) + `POST /documents/upload/single` |
| `DocumentViewer`   | `GET /documents/detail/:id` → `thumbnailKey` (presigned URL) untuk preview   |
| `MetadataCard`     | `GET /documents/detail/:id` → `filename`, `mimetype`, `size`, `createdAt`    |
| `ProcessingStats`  | `GET /documents/list` → agregasi `status` (`UPLOADED/PROCESSING/INDEXED/FAILED`) |
| `ChatPanel`        | `POST /chats/send` (SSE) → render `token` secara incremental, tampilkan `sources` |

Contoh state di `App.tsx` (angkat state dokumen terpilih ke App agar bisa dipakai lintas komponen):

```tsx
import { useEffect, useState } from "react"
import { listDocuments, type DocumentItem } from "./lib/api"

function App() {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const refresh = () =>
    listDocuments(1, 10).then((res) => setDocuments(res.data))

  useEffect(() => { refresh() }, [])

  return (
    // <Sidebar documents={documents} onSelect={setSelectedId} onUploaded={refresh} />
    // <DocumentViewer document={documents.find(d => d.id === selectedId)} />
    // <ChatPanel docId={selectedId} />
    ...
  )
}
```

> **Catatan:** status dokumen berubah asinkron oleh worker (BullMQ). Setelah upload, panggil `refresh()` secara berkala (polling tiap 2–3 detik) sampai status `INDEXED`/`FAILED`, karena tidak ada endpoint notifikasi.

## 4. Hal yang Perlu Diperhatikan

1. **Tidak ada endpoint delete/update dokumen** dan **list chat room/messages** — hanya upload, list, detail, dan chat send. Jika butuh, tambahkan di backend.
2. **Rate limit upload**: 5 file/menit per IP — tangani HTTP 429 di UI.
3. **Ukuran file maksimal 10 MB** — validasi di sisi frontend sebelum upload (HTTP 413 dari backend).
4. **Chat tidak persisten per sesi browser**: setiap `POST /chats/send` membuat room baru. Simpan `roomId` dari event `room` jika ingin menampilkan judul/riwayat (belum ada endpoint GET rooms).
5. **SSE via proxy dev**: jika memakai Vite proxy, pastikan proxy tidak mem-buffer response SSE, atau langsung panggil `http://localhost:3000` karena CORS sudah `*`.
