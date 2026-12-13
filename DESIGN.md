# DESIGN.md — DocPilot AI (Dark Glow Dashboard)

Dokumen ini merangkum design system dari screenshot referensi "DocPilot AI". Nilai warna dan ukuran adalah **estimasi dari gambar** (acuan viewport desktop ±1440px), jadi sesuaikan lagi jika sudah ada file Figma/brand asli.

---

## 1. Karakter Visual

- **Tema:** dark navy dengan aksen cyan–biru neon (futuristik, "AI product").
- **Kesan:** premium, teknis, tenang. Banyak ruang gelap, konten utama menonjol lewat border glow.
- **Ciri utama:**
  - Permukaan bertingkat (background → panel → card) dengan perbedaan tipis.
  - Border 1px biru/cyan semi-transparan + glow lembut pada elemen aktif/penting.
  - Data viz minimalis: bar chart gradasi dan area chart (sparkline) dengan fill transparan.
  - Teks sekunder redup, link/citation berwarna biru terang.

---

## 2. Design Tokens

### 2.1 Warna

| Token | Hex (estimasi) | Penggunaan |
|---|---|---|
| `--bg-base` | `#050B18` | Background halaman terdalam |
| `--bg-surface` | `#0A1426` | Sidebar, top bar |
| `--bg-panel` | `#0D1B33` | Panel/card utama (viewer, stats, chat) |
| `--bg-elevated` | `#112544` | Chip, input, item hover |
| `--border-subtle` | `rgba(90,150,255,0.15)` | Divider, border card biasa |
| `--border-glow` | `rgba(56,189,248,0.45)` | Border elemen aktif / bubble chat |
| `--primary` | `#22D3EE` | Aksen utama (cyan) |
| `--primary-2` | `#3B82F6` | Aksen sekunder (biru) |
| `--accent-gradient` | `linear-gradient(135deg,#22D3EE,#3B82F6)` | Tombol kirim, logo, bar chart |
| `--text-primary` | `#E8F0FB` | Judul, teks utama |
| `--text-secondary` | `#8CA0BF` | Label, metadata, placeholder |
| `--text-muted` | `#5E7391` | Teks pendukung, ikon non-aktif |
| `--link` | `#4DA3FF` | Link sitasi/citation |
| `--success` | `#34D399` | Status "Indexed", "Complete", "Ready", progress bar |
| `--danger` | `#F43F5E` | Dot notifikasi |
| `--paper` | `#FFFFFF` | Thumbnail halaman dokumen |

Warna proyek (avatar kotak kecil di sidebar): Alpha `#3B82F6`, Beta `#10B981`, Delta `#EC4899`.

### 2.2 Tipografi

- **Font family:** sans-serif geometris modern (mirip Inter / Plus Jakarta Sans). Rekomendasi: `Inter, "Plus Jakarta Sans", system-ui, sans-serif`.
- Logo "DocPilot AI" boleh memakai weight lebih tebal (600–700).

| Peran | Ukuran | Weight | Warna |
|---|---|---|---|
| Judul halaman (top bar "DocPilot") | 24px | 500 | `--text-primary` |
| Judul dokumen | 22px | 500 | `--text-primary` |
| Judul panel (Document Metadata, Processing Stats, Document Intelligence) | 18–20px | 500 | `--text-primary` |
| Body / pesan chat | 15–16px | 400 | `--text-primary` |
| Nav item | 16px | 500 | `--text-secondary` (aktif: `--text-primary`) |
| Label kecil (Size, Type, Pages, Status) | 13–14px | 400 | `--text-secondary` |
| Nilai (1.2MB, PDF, 26) | 16px | 500 | `--text-primary` |
| Timestamp / caption | 12px | 400 | `--text-muted` |

### 2.3 Spacing & Radius

- Skala spacing: `4 / 8 / 12 / 16 / 20 / 24 / 32`.
- Padding card: `20–24px`. Gap antar card: `16px`.
- Radius: `--radius-sm 8px` (chip), `--radius-md 12px` (input, nav item), `--radius-lg 16px` (card/panel), `--radius-pill 999px` (workspace pill, avatar).

### 2.4 Efek

- **Glow aktif:** `box-shadow: 0 0 0 1px var(--border-glow), 0 0 24px rgba(34,211,238,0.18);`
- **Card biasa:** `border: 1px solid var(--border-subtle); background: var(--bg-panel);`
- **Glass ringan (opsional):** `backdrop-filter: blur(12px)` pada bubble chat dan sidebar widget.
- **Gradient bar chart:** atas `#3B82F6` → bawah `#22D3EE` (opacity naik dari kiri ke kanan).
- **Area chart:** stroke 2px (`--primary-2` untuk entity extraction, `--success` untuk semantic indexing), fill gradient transparan ke bawah.

---

## 3. Layout

Tiga zona utama:

```
┌──────────┬───────────────────────────────────┬──────────────┐
│          │ Top bar (back, title, workspace,  │              │
│ Sidebar  │ search, notif, avatar)            │              │
│ ~240px   ├────────────────────────┬──────────┤              │
│          │ Main content           │ Document │              │
│          │ (viewer, metadata,     │ Intelli- │              │
│          │  processing stats)     │ gence    │              │
│          │                        │ ~340px   │              │
└──────────┴────────────────────────┴──────────┘──────────────┘
```

- **Sidebar** (lebar tetap ±240px): logo, navigasi utama, di bawah ada widget multi-tenant dan profil user.
- **Top bar** (tinggi ±64px): tombol kembali, judul halaman, pill Workspace/Project di kanan, ikon search, notifikasi, avatar.
- **Main content:** card bertumpuk vertikal — viewer dokumen (paling besar), Document Metadata (collapsible), Document Processing Stats (collapsible).
- **Right panel** "Document Intelligence" (±340px): chat AI dengan dokumen, tinggi penuh.
- **Responsif (saran):**
  - ≥1280px: tiga kolom seperti di atas.
  - 768–1279px: sidebar jadi ikon saja (72px), panel chat jadi drawer.
  - <768px: sidebar jadi bottom nav/hamburger, chat jadi halaman/sheet terpisah.

---

## 4. Komponen

### 4.1 Sidebar
- Logo: ikon "A" gradien cyan–biru + teks "DocPilot AI".
- Nav item: ikon outline 20px + label. Tinggi ±48px, radius 12px.
  - **Default:** teks/ikon `--text-secondary`, tanpa background.
  - **Hover:** background `--bg-elevated`.
  - **Aktif (Dashboard):** background gradasi teal gelap, border glow cyan, teks `--text-primary`.
- Item: Dashboard, My Documents, Search, AI Tools, Teams, Settings.
- **Widget "Multi-tenant workspace":** card kecil dengan ikon gear, daftar Projects (collapsible) dengan avatar kotak berhuruf (A/S/R) + nama proyek.
- **Profil bawah:** tombol logout (ikon), avatar bulat, nama + role (mis. "Sarah J. / Admin").

### 4.2 Top Bar
- Tombol back: kotak 40px, border subtle, ikon panah.
- **Workspace pill:** `Workspace: Alpha | Project: Security Audit Q3` — label redup, nilai terang, divider vertikal tipis, border subtle, radius 12px.
- Ikon search & notifikasi (dot merah di pojok kanan atas), avatar bulat 40px + chevron dropdown.

### 4.3 Document Viewer Card
- Header: judul dokumen + baris meta `Page 4 of 25 | Doc ID | Uploaded` (warna sekunder, dipisah `|`).
- Toolbar viewer: label halaman di kiri; ikon aksi di kanan (zoom, simpan/halaman, download, share), 20px, `--text-secondary`, hover `--primary`.
- Area preview: background gelap, thumbnail halaman putih berderet grid 2×2, jarak ±12px, tanpa radius besar (tampak seperti kertas).

### 4.4 Document Metadata (collapsible)
- Header dengan chevron di kanan.
- Grid 4 kolom, dipisah divider vertikal tipis: **Size, Type, Pages, Status**.
- Label kecil di atas, nilai di bawah. Status "Indexed" berwarna `--success`.

### 4.5 Document Processing Stats (collapsible)
- Grid 4 kolom: **Pages Processed, Entity Extraction, Vector Status, Semantic Indexing**.
- Tiap kolom: label, sub-status berwarna (progress `(20/28)`, persen, "Complete", "Ready"), lalu visual:
  - Pages Processed → bar chart mini bergradasi.
  - Entity Extraction → area chart biru.
  - Vector Status → progress bar hijau penuh + teks "2048 Chunks".
  - Semantic Indexing → area chart hijau.

### 4.6 Document Intelligence (Chat Panel)
- **Header:** judul, ikon history, menu (⋯), tutup (✕).
- **Bubble user:** rata kanan, border glow biru, background `--bg-elevated`, radius 16px, timestamp kecil di bawah.
- **Bubble asisten:** avatar bulat gradien ungu–biru dengan logo, label "DocPilot Assistant", isi dalam card border glow cyan.
  - Daftar bernomor rekomendasi.
  - Setiap poin diakhiri sumber: `[Source: Page 12, Sec 4.2]` — bagian halaman/bagian berwarna `--link`, klik untuk lompat ke halaman di viewer.
  - Blok **Citations:** kumpulan chip (border subtle, radius 8px, teks link).
- **Feedback:** ikon thumbs up/down di bawah jawaban.
- **Input:** textarea "Type a message…", baris ikon di bawah (attach, screenshot/crop, lampiran, code, tambah) dan tombol kirim kotak bergradien cyan–biru.

---

## 5. Ikonografi

- Gaya: outline, stroke 1.5px, sudut membulat (gaya Lucide/Feather).
- Ukuran: 20px nav & toolbar, 16px di chip/input.
- Warna default `--text-secondary`; hover/aktif `--primary`.

---

## 6. Interaksi & State

| Elemen | Hover | Aktif/Fokus | Disabled |
|---|---|---|---|
| Nav item | bg `--bg-elevated` | glow border cyan | opacity 0.4 |
| Ikon toolbar | warna `--primary` | bg `--bg-elevated` | opacity 0.4 |
| Chip citation | border `--primary` | bg `rgba(34,211,238,0.12)` | — |
| Input chat | — | border `--border-glow` + glow | — |
| Tombol kirim | brightness 1.1 | scale 0.97 | opacity 0.5 |

- Transisi: `150–200ms ease-out`.
- Card collapsible: animasi tinggi 200ms, chevron berputar 180°.
- Klik link sitasi: scroll/jump ke halaman di viewer + highlight sementara (glow 1.5 detik).

---

## 7. Catatan Aksesibilitas

- Kontras teks sekunder (`#8CA0BF` di atas `#0D1B33`) sudah cukup untuk teks ≥14px; jangan pakai `--text-muted` untuk teks penting.
- Jangan mengandalkan warna saja untuk status; sertakan teks ("Indexed", "Complete").
- Semua ikon-only button wajib punya `aria-label`.
- Fokus keyboard harus terlihat jelas (ring cyan 2px).
- Dukung `prefers-reduced-motion` untuk animasi glow dan chart.

---

## 8. Catatan dari Referensi

Screenshot ini kemungkinan hasil generate AI, sehingga ada beberapa teks yang salah/tidak konsisten. **Jangan disalin ke implementasi:**
- Halaman dokumen tidak konsisten (4 of 25 vs 4 of 28 vs 26 pages), dan penomoran daftar rekomendasi ada yang dobel (1, 2, 2).
- Typo seperti "Muiti-tenant", "optimlzing", "Citationc", "Athnin", "Semantis".
- Gunakan data dan copy yang benar saat implementasi.

---

## 9. CSS Variables (siap pakai)

```css
:root {
  --bg-base: #050B18;
  --bg-surface: #0A1426;
  --bg-panel: #0D1B33;
  --bg-elevated: #112544;

  --border-subtle: rgba(90, 150, 255, 0.15);
  --border-glow: rgba(56, 189, 248, 0.45);

  --primary: #22D3EE;
  --primary-2: #3B82F6;
  --accent-gradient: linear-gradient(135deg, #22D3EE, #3B82F6);

  --text-primary: #E8F0FB;
  --text-secondary: #8CA0BF;
  --text-muted: #5E7391;
  --link: #4DA3FF;

  --success: #34D399;
  --danger: #F43F5E;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 999px;

  --glow-active: 0 0 0 1px var(--border-glow), 0 0 24px rgba(34, 211, 238, 0.18);
  --font-sans: Inter, "Plus Jakarta Sans", system-ui, sans-serif;
}

body {
  background: var(--bg-base);
  color: var(--text-primary);
  font-family: var(--font-sans);
}

.card {
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 20px 24px;
}

.card--glow { box-shadow: var(--glow-active); }
```
