import os


import sys, json, httpx
import re
import unicodedata
from dotenv import load_dotenv
load_dotenv()

DOCLING_API_URL = os.getenv("DOCLING_API_URL", "http://localhost:5001/v1/convert/file")


# Cocokkan bullet polos (-, *, •) yang BUKAN diikuti penomoran (baik '1.', '1)', maupun '1 ')
BULLET_LINE_RE = re.compile(
    r"^(\s*)[-\*•]\s+(?!(?:\d+|[a-zA-Z])(?:[\.\)]|\s+))(.+)$"
)

# Cocokkan daftar dari Docling yang berbentuk '- 1 Teks' (bullet + angka tanpa titik)
DOCLING_NUMBERED_RE = re.compile(r"^(\s*)[-\*•]\s+(\d+)\s+(.+)$")

def extract_via_docling_serve(file_path: str, use_ocr : bool) -> dict:
    with open(file_path, "rb") as f:
        files = {
            "files": (file_path, f, "application/pdf")
        }
        data ={
            "to_formats": ["md", "json"],
            "pdf_backend": "pypdfium2",
             "do_ocr": "true" if use_ocr else "false",
            "do_table_structure": "true",
            "table_mode": "fast",
            "image_export_mode": "placeholder",  
            "generate_picture_images": "false",  
        }
        if(use_ocr):
            data.update({
                 "force_ocr": "true",
                "ocr_engine": "easyocr", 
                "ocr_lang": ["id", "en"],
            })

        print("Running httpx post, getting file from file_path and process it.")
        response = httpx.post(DOCLING_API_URL, files=files, data=data, timeout=200)

    response.raise_for_status()
    result = response.json()
    return {
        "markdown": result["document"]["md_content"],
        "json": result["document"]["json_content"],
    }

def _normalize_encoding(markdown: str) -> str:
    # 1. Normalisasi Unicode (NFKC mengubah ligatur 'ﬁ' -> 'fi' & '\xa0' -> spasi biasa)
    text = unicodedata.normalize("NFKC", markdown)
    return "".join(ch for ch in text if unicodedata.category(ch)[0] != "C" or ch in "\n\t")

def _heading_levels(markdown: str) -> str:
    def _min_level(text: str) -> int:
        levels = [len(m) for m in re.findall(r"^(#{1,6})(?=\s)", text, re.MULTILINE)]
        return min(levels) if levels else 1

    min_level = _min_level(markdown)
    if min_level <= 1:
        return markdown

    def _shift(match: re.Match) -> str:
        return "#" * max(1, len(match.group(1)) - min_level + 1)

    return re.sub(r"^(#{1,6})(?=\s)", _shift, markdown, flags=re.MULTILINE)

def _demote_colon_headings(markdown: str) -> str:
    """Turunkan heading bertanda ':' menjadi bold jika berupa kalimat pengantar (>= 3 kata)."""
    def _replacer(match: re.Match) -> str:
        heading_text = match.group(1).strip()
        word_count = len(heading_text.rstrip(":").split())
        # Pertahankan sebagai H2 jika label struktural pendek (misal: 'Tembusan:', 'Lampiran:')
        if word_count <= 2:
            return f"## {heading_text}"
        return f"**{heading_text}**"
    return re.sub(r"^#{1,6}\s+(.+?:)\s*$", _replacer, markdown, flags=re.MULTILINE)

def _clean_ocr_punctuation(md_text: str) -> str:
    """Bersihkan salah baca OCR titik koma dan seragamkan daftar bullet menjadi angka."""
    # 1. Ubah ';' menjadi ',' jika diapit dua kata huruf kecil (misal: 'narkotika; psikotropika')
    md_text = re.sub(r"([a-zA-Z0-9\)]);(\s+[a-z])", r"\1,\2", md_text)

    # 2. Konversi bullet polos menjadi angka berurutan agar terdeteksi sebagai parent_markers
    md_text = _normalize_bullets_to_numbered(md_text)

    return md_text

def _normalize_bullets_to_numbered(md_text: str) -> str:
    """Rapikan format '- 1 Teks' menjadi '1. Teks', lalu ubah bullet polos menjadi angka berurutan."""
    lines = md_text.splitlines()
    normalized_lines = []
    counter = 0

    for line in lines:
        # 1. Tangani kasus '- 1 Menyediakan...' dari Docling -> ubah langsung jadi '1. Menyediakan...'
        docling_num_match = DOCLING_NUMBERED_RE.match(line)
        if docling_num_match:
            indent, num, content = docling_num_match.groups()
            counter = 0
            normalized_lines.append(f"{indent}{num}. {content}")
            continue

        # 2. Tangani bullet polos ('- Poin...') -> ubah jadi angka berurutan
        match = BULLET_LINE_RE.match(line)
        if match:
            indent, content = match.groups()
            counter += 1
            normalized_lines.append(f"{indent}{counter}. {content}")
        else:
            if line.strip():
                counter = 0
            normalized_lines.append(line)

    return "\n".join(normalized_lines)

def _fix_structural_labels_and_order(markdown: str) -> str:
    """
    1. Ubah label struktural polos (VISI:, MISI:, TUJUAN:) menjadi heading H2 (##).
    2. Pastikan blok ## VISI: berada di bawah # H1 jika urutan baca PDF terbalik.
    """
    # 1. Promosikan label VISI/MISI/TUJUAN polos atau bold di awal baris menjadi ##
    markdown = re.sub(
        r"^(?:\*\*)?(VISI|MISI|TUJUAN|SASARAN)\s*:(?:\*\*)?\s*$",
        r"## \1:",
        markdown,
        flags=re.MULTILINE | re.IGNORECASE,
    )

    # 2a. Kasus A: '## VISI:' muncul SEBELUM '# JUDUL', tetapi isinya berada SETELAH '# JUDUL'
    pattern_empty_visi_before_h1 = re.compile(
        r"^##\s+VISI:\s*\n+(?P<h1>#\s+[^\n]+)\n+",
        flags=re.MULTILINE | re.IGNORECASE,
    )
    if pattern_empty_visi_before_h1.search(markdown):
        markdown = pattern_empty_visi_before_h1.sub(r"\g<h1>\n\n## VISI:\n", markdown, count=1)
        return markdown

    # 2b. Kasus B: '## VISI:' beserta isinya muncul SEBELUM '# JUDUL'
    pattern_full_visi_before_h1 = re.compile(
        r"^(?P<visi>##\s+VISI:\s*\n+[^\n#]+)\n+(?P<h1>#\s+[^\n]+)",
        flags=re.MULTILINE | re.IGNORECASE,
    )
    markdown = pattern_full_visi_before_h1.sub(r"\g<h1>\n\n\g<visi>", markdown, count=1)

    return markdown


SIGNATURE_LABEL_RE = re.compile(
    r"^(?:ditetapkan di|pada tanggal|tempat|tanggal|place|date)\b[^\n]{0,40}$",
    re.IGNORECASE,
)

def _merge_signature_block(md_text: str) -> str:
    """
    Gabungkan blok penutup dokumen (tempat/tanggal tanda tangan) yang oleh Docling
    dipecah per-baris menjadi baris inline, misal:
        Ditetapkan di / Pada tanggal / : / : / Baturaja / 02 Juni 2026
    menjadi:
        Ditetapkan di : Baturaja
        Pada tanggal : 02 Juni 2026
    """
    lines = md_text.split("\n")
    out = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if SIGNATURE_LABEL_RE.match(line.strip()):
            # Kumpulkan blok: baris pendek berurutan (label, ':', nilai), lewati baris kosong
            block = []
            j = i
            while j < len(lines):
                s = lines[j].strip()
                if not s:
                    k = j + 1
                    while k < len(lines) and not lines[k].strip():
                        k += 1
                    if k < len(lines) and len(lines[k].strip()) <= 60 and not lines[k].lstrip().startswith(("#", "|", "-")):
                        j = k
                        continue
                    break
                if len(s) > 60 or s.startswith(("#", "|")):
                    break
                block.append(s)
                j += 1

            if len(block) >= 2:
                # Pasangkan label dengan nilai berurutan: label pertama + nilai pertama, dst.
                # Docling bisa mengeluarkan urutan berbeda:
                #   (a) label, ':', nilai, label, ':', nilai
                #   (b) label, label, ':', ':', nilai, nilai
                #   (c) label, label, ': nilai', ': nilai'
                labels: list[str] = []
                values: list[str] = []
                for s in block:
                    if SIGNATURE_LABEL_RE.match(s):
                        labels.append(s.rstrip(" :"))
                    elif re.fullmatch(r":+", s):
                        continue
                    else:
                        values.append(s.lstrip(" :").strip())
                merged: list[str] = []
                if labels and values:
                    for idx, label in enumerate(labels):
                        if idx < len(values):
                            merged.append(f"{label} : {values[idx]}")
                        else:
                            merged.append(label)
                    merged.extend(values[len(labels):])
                else:
                    merged.extend(block)
                out.extend(merged)
                i = j
                continue

        out.append(line)
        i += 1
    return "\n".join(out)

def _normalize_markdown(text: str) -> str:
    # 1. Samakan format line ending (Windows \r\n -> Unix \n) dan hapus tag placeholder image
    text = text.replace("\r\n", "\n")
    text = re.sub(r"<!--\s*image\s*-->", "", text)
    # remove_trailing_artifacts
    text = text.rstrip().rstrip("`").rstrip()
    lines = text.split("\n")
    cleaned_lines = []

    for line in lines:
        # 2. Buang spasi berlebih di ujung kanan baris
        line = line.rstrip()

        # Jika baris kosong, simpan sementara (nanti dirapikan di tahap akhir)
        if not line:
            cleaned_lines.append("")
            continue

        # 3. Kasus khusus: Baris tabel Markdown (diawali '|')
        if line.lstrip().startswith("|"):
            raw_cells = line.strip().strip("|").split("|")
            cells = []
            for cell in raw_cells:
                cleaned_cell = re.sub(r"[ \t]+", " ", cell.strip())
                # Ringkas garis separator panjang (misal '-------') menjadi '---' (pertahankan alignment ':')
                if re.fullmatch(r":?-{3,}:?", cleaned_cell):
                    left = ":" if cleaned_cell.startswith(":") else ""
                    right = ":" if cleaned_cell.endswith(":") else ""
                    cleaned_cell = f"{left}---{right}"
                cells.append(cleaned_cell)
            cleaned_lines.append("| " + " | ".join(cells) + " |")
            continue

        # 4. Kasus teks biasa / heading / list: jaga indentasi awal baris
        leading_spaces = len(line) - len(line.lstrip(" "))
        content = line.lstrip(" ")
        content = re.sub(r"[ \t]{2,}", " ", content)
        
        cleaned_lines.append((" " * leading_spaces) + content)

    # 5. Gabungkan kembali dan kompres baris kosong berlebih akibat penghapusan image
    normalized_text = "\n".join(cleaned_lines)
    normalized_text = re.sub(r"\n{3,}", "\n\n", normalized_text)

    # 6. Normalisasi heading levels dan demote colon headings
    text_step = _heading_levels(normalized_text.strip())
    text_step = _demote_colon_headings(text_step)
    text_step = _fix_structural_labels_and_order(text_step)
    text_step = _merge_signature_block(text_step)
    result = _clean_ocr_punctuation(text_step)
    return result


def normalization (markdown :str):
    encoding = _normalize_encoding(markdown=markdown)
    normalize = _normalize_markdown(text = encoding)
    return normalize


def main() -> None:
    payload = json.loads(sys.stdin.read())
    try:
        parsed = extract_via_docling_serve(payload["file_path"], use_ocr=False)
        clean_md = normalization(parsed['markdown'])
        if(len(clean_md) < 100):
            print("Invalid markdown, rotate using ocr")
            parsed = extract_via_docling_serve(payload["file_path"], use_ocr=True)
            clean_md = normalization(parsed['markdown'])
        print(clean_md)
        sys.stdout.write(json.dumps({"ok": True, "data": {"markdown": clean_md}}) + "\n")
    except Exception as exc:  
        sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stderr.write(f"[extract.py] extraction failed: {exc}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
