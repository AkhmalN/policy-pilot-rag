import argparse
from contextlib import redirect_stdout
from datetime import datetime
from html import unescape
import math
import os
from pathlib import Path


import sys, json, httpx
import re
from dotenv import load_dotenv
load_dotenv()

DOCLING_API_URL = os.getenv("DOCLING_API_URL", "http://localhost:5001/v1/convert/file")
DEBUG_MARKDOWN_DIR = Path(__file__).resolve().parents[1] / "debug" / "markdown"
OCR_CONFIDENCE_RETRY_THRESHOLD = 0.5
PAGE_BREAK_MARKER_RE = re.compile(
    r"^[ \t]*-{3}[ \t]*Halaman[ \t]+Selanjutnya[ \t]*-{3}[ \t]*$",
    re.IGNORECASE | re.MULTILINE,
)


def extract_via_docling_serve(file_path: str, use_ocr: bool) -> dict:
    with open(file_path, "rb") as f:
        files = {
            "files": (file_path, f, "application/pdf")
        }
        data = {
            "to_formats": ["md", "json"],
            "pdf_backend": "pypdfium2",
            "do_ocr": "true" if use_ocr else "false",
            "do_table_structure": "true",
            "table_mode": "fast",
            "image_export_mode": "placeholder",
            "generate_picture_images": "false",
            "md_page_break_placeholder": "\n\n--- Halaman Selanjutnya ---\n\n",
        }
        if use_ocr:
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
        "confidence": result.get("confidence"),
    }


def _remove_html_tag_placeholder(markdown: str) -> str:
    """Hapus html tag placeholder dan rapikan baris kosong berlebih akibat penghapusannya."""
    text = unescape(markdown.replace("\r\n", "\n"))
    text = re.sub(r"<!--\s*image\s*-->", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _has_no_extracted_content(markdown: str) -> bool:
    """Periksa apakah Markdown hanya berisi page-break marker atau whitespace."""
    content = PAGE_BREAK_MARKER_RE.sub("", markdown)
    return not content.strip()


def _normalize_repeated_spaces(markdown: str) -> str:
    """Rapikan spasi berulang pada teks dan tabel tanpa mengubah code block."""
    lines = markdown.split("\n")
    normalized_lines = []
    in_code_block = False

    for line in lines:
        if re.match(r"^[ \t]*(```|~~~)", line):
            in_code_block = not in_code_block
            normalized_lines.append(line)
            continue

        if in_code_block:
            normalized_lines.append(line)
            continue
        """Merapikan strip berulang untuk tabel"""     
        if line.lstrip().startswith("|"):
            cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
            if cells and all(re.fullmatch(r":?-{3,}:?", cell) for cell in cells):
                normalized_cells = [
                    f"{':' if cell.startswith(':') else ''}---"
                    f"{':' if cell.endswith(':') else ''}"
                    for cell in cells
                ]
                normalized_lines.append("| " + " | ".join(normalized_cells) + " |")
                continue

        indent = re.match(r"^[ \t]*", line).group()
        content = line[len(indent):]
        content = re.sub(r"(?<=\S)[ \t]{2,}(?=\S)", " ", content)
        normalized_lines.append(indent + content)

    return "\n".join(normalized_lines)


def _clean_ocr_punctuation(markdown: str) -> str:
    """Ubah titik koma hasil OCR menjadi koma.

    Dua aturan:
    1. Titik koma diikuti kata berhuruf kecil dianggap salah baca OCR dari koma.
    2. Baris dengan >= 2 titik koma yang memisahkan kata (pola enumerasi
       "X; Y; Z") dianggap daftar, semua titik koma diubah menjadi koma.
       Ini menangani kasus item berkapital seperti
       "Transparency; Accountability; Responsibility;" yang lolos dari aturan 1.
    """
    lines = markdown.split("\n")
    in_code_block = False

    for index, line in enumerate(lines):
        if re.match(r"^[ \t]*(```|~~~)", line):
            in_code_block = not in_code_block
            continue
        if in_code_block:
            continue

        # Aturan 1: titik koma diikuti huruf kecil -> koma.
        lines[index] = re.sub(r"([a-zA-Z0-9\)]);(\s+[a-z])", r"\1,\2", lines[index])

        # Aturan 2: enumerasi "X; Y; Z" (>= 2 titik koma pemisah kata) -> koma.
        if len(re.findall(r"[a-zA-Z0-9\)];\s+[a-zA-Z0-9\)]", lines[index])) >= 2:
            lines[index] = re.sub(
                r"([a-zA-Z0-9\)]);(?=\s+[a-zA-Z0-9\)])",
                r"\1,",
                lines[index],
            )

    return "\n".join(lines)


def _normalize_list_markers(markdown: str) -> str:
    """Tambahkan titik pada marker angka atau huruf di awal item daftar."""
    lines = markdown.split("\n")
    normalized_lines = []
    in_code_block = False

    for line in lines:
        if re.match(r"^[ \t]*(```|~~~)", line):
            in_code_block = not in_code_block
            normalized_lines.append(line)
            continue

        if in_code_block:
            normalized_lines.append(line)
            continue

        line = re.sub(
            r"^([ \t]*[-*+][ \t]+(?:\d+|[A-Za-z]))(\.?)(?=[ \t]|$)",
            r"\1.",
            line,
        )
        normalized_lines.append(line)

    return "\n".join(normalized_lines)


def _renumber_orphan_list_items(markdown: str) -> str:
    """Perbaiki item daftar yang kehilangan nomor atau bullet akibat OCR.

    Dua perbaikan:
    1. Bullet tanpa nomor (mis. "- Mematuhi, ...") yang muncul di antara item
       bernomor diberi nomor urut berikutnya (mis. "- 2. Mematuhi, ...").
    2. Item bernomor tanpa bullet (mis. "4. Menempatkan ...") yang muncul di
       antara item ber-bullet diberi bullet agar format daftar konsisten
       (mis. "- 4. Menempatkan ...").
    """
    lines = markdown.split("\n")
    in_code_block = False

    bullet_re = re.compile(r"^([ \t]*[-*+][ \t]+)(.+)$")
    numbered_re = re.compile(r"^(?:[-*+][ \t]+)?(\d+[\.\)])\s+(.+)$")
    bare_numbered_re = re.compile(r"^(\d+[\.\)])\s+(.+)$")

    last_number = 0
    prev_was_numbered = False

    for index, line in enumerate(lines):
        if re.match(r"^[ \t]*(```|~~~)", line):
            in_code_block = not in_code_block
            continue
        if in_code_block or not line.strip():
            continue

        numbered_match = numbered_re.match(line.strip())
        if numbered_match:
            last_number = int(numbered_match.group(1)[:-1])
            prev_was_numbered = True
            continue

        bullet_match = bullet_re.match(line)
        if bullet_match:
            indent, content = bullet_match.group(1), bullet_match.group(2)
            # Sub-poin huruf (a., b)) tidak diberi nomor induk.
            if re.match(r"^[A-Za-z][\.\)]\s", content):
                continue
            if prev_was_numbered:
                last_number += 1
                lines[index] = f"{indent}{last_number}. {content}"
            continue

        # Item bernomor tanpa bullet di antara item ber-bullet -> tambahkan bullet.
        bare_numbered = bare_numbered_re.match(line.strip())
        if bare_numbered:
            if prev_was_numbered:
                indent = re.match(r"^[ \t]*", line).group()
                lines[index] = f"{indent}- {line.strip()}"
            last_number = int(bare_numbered.group(1)[:-1])
            prev_was_numbered = True
            continue

        # Baris lain (paragraf, penutup) mengakhiri urutan daftar.
        prev_was_numbered = False

    return "\n".join(lines)


def _normalize_extraction_punctuation(markdown: str) -> str:
    """Hapus titik dua berlebih sebelum titik di akhir baris, kecuali di code block."""
    lines = markdown.split("\n")
    in_code_block = False

    for index, line in enumerate(lines):
        if re.match(r"^[ \t]*(```|~~~)", line):
            in_code_block = not in_code_block
            continue
        if in_code_block:
            continue

        lines[index] = re.sub(r":[ \t]*(?=\.[ \t]*$)", "", line)

    return "\n".join(lines)


def _demote_false_heading(markdown: str) -> str:
    """Ubah heading palsu 'Perusahaan berkomitmen:' menjadi teks biasa."""
    return re.sub(
        r"(?im)^[ \t]*#{1,6}[ \t]+(Perusahaan[ \t]+berkomitmen:)[ \t]*$",
        r"\1",
        markdown,
    )


def _inline_format_document_closing(markdown: str) -> str:
    """Rapikan blok penutup dokumen menjadi satu baris tanpa mengubah bagian sebelumnya."""
    text = markdown.replace("\r\n", "\n").replace("\r", "\n")
    closing_pattern = re.compile(
        r"(?im)^[ \t]*(?:#{1,6}[ \t]*)?Ditetapkan[ \t]+di\b"
    )
    date_pattern = re.compile(r"(?i)\bPada[ \t]+tanggal\b")

    for match in reversed(list(closing_pattern.finditer(text))):
        closing = text[match.start():]
        if not date_pattern.search(closing):
            continue

        closing = re.sub(r"\s+:", ":", closing)
        closing = re.sub(r"\s+", " ", closing).strip()
        return f"{text[:match.start()].rstrip()}\n\n{closing}"

    return text


def _get_low_score(confidence: dict | None) -> float | None:
    """Ambil low_score Docling yang valid, atau None jika skornya tidak tersedia."""
    low_score = confidence.get("low_score") if isinstance(confidence, dict) else None
    if isinstance(low_score, (int, float)) and math.isfinite(low_score):
        return float(low_score)
    return None


def _extract_markdown(file_path: str) -> tuple[str, dict]:
    """Ekstrak Markdown dan kembalikan confidence report dari setiap mode OCR."""
    parsed = extract_via_docling_serve(file_path, use_ocr=False)
    clean_md = _remove_html_tag_placeholder(parsed["markdown"])
    confidence = {
        "without_ocr": parsed.get("confidence"),
        "with_ocr": None,
        "ocr_used": False,
    }

    low_score = _get_low_score(confidence["without_ocr"])
    has_no_content = _has_no_extracted_content(clean_md)
    if has_no_content or (low_score is None and len(clean_md) < 100):
        if has_no_content:
            print(
                "Markdown is empty after cleanup; retrying extraction with OCR.",
                file=sys.stderr,
            )
        else:
            print("Invalid markdown, rotate using ocr")
        parsed = extract_via_docling_serve(file_path, use_ocr=True)
        clean_md = _remove_html_tag_placeholder(parsed["markdown"])
        confidence["with_ocr"] = parsed.get("confidence")
        confidence["ocr_used"] = True
    elif low_score is not None and low_score < OCR_CONFIDENCE_RETRY_THRESHOLD:
        print(
            "Docling low_score below 0.5; retrying extraction with OCR.",
            file=sys.stderr,
        )
        parsed = extract_via_docling_serve(file_path, use_ocr=True)
        clean_md = _remove_html_tag_placeholder(parsed["markdown"])
        confidence["with_ocr"] = parsed.get("confidence")
        confidence["ocr_used"] = True

    clean_md = _normalize_repeated_spaces(clean_md)
    clean_md = _clean_ocr_punctuation(clean_md)
    clean_md = _normalize_list_markers(clean_md)
    clean_md = _renumber_orphan_list_items(clean_md)
    clean_md = _normalize_extraction_punctuation(clean_md)
    clean_md = _demote_false_heading(clean_md)
    return _inline_format_document_closing(clean_md), confidence


def main() -> None:
    """Jalankan ekstraksi melalui CLI atau protokol stdin/JSON untuk worker."""
    if len(sys.argv) > 1:
        parser = argparse.ArgumentParser(description="Extract Markdown directly from a file.")
        parser.add_argument("file_path", help="Path to the file to extract")
        args = parser.parse_args()
        try:
            with redirect_stdout(sys.stderr):
                clean_md, confidence = _extract_markdown(args.file_path)
            DEBUG_MARKDOWN_DIR.mkdir(parents=True, exist_ok=True)
            timestamp = datetime.now().strftime("%H-%M-%S-%f")
            output_path = DEBUG_MARKDOWN_DIR / f"{timestamp}_{Path(args.file_path).stem}.md"
            output_path.write_text(clean_md + "\n", encoding="utf-8")
            sys.stderr.write(f"Saved Markdown to {output_path}\n")
            sys.stderr.write(f"Docling confidence: {json.dumps(confidence, ensure_ascii=False)}\n")
            sys.stdout.write(clean_md + "\n")
        except Exception as exc:
            sys.stderr.write(f"[extract-1.py] extraction failed: {exc}\n")
            sys.exit(1)
        return

    payload = json.loads(sys.stdin.read())
    try:
        clean_md, confidence = _extract_markdown(payload["file_path"])
        sys.stdout.write(
            json.dumps(
                {
                    "ok": True,
                    "data": {"markdown": clean_md, "confidence": confidence},
                }
            )
            + "\n"
        )
    except Exception as exc:
        sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stderr.write(f"[extract-1.py] extraction failed: {exc}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
