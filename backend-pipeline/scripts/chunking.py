import re
from langchain_text_splitters import (
    MarkdownHeaderTextSplitter,
    RecursiveCharacterTextSplitter,
)

HEADERS = [("#", "h1"), ("##", "h2"), ("###", "h3"), ("####", "h4")]

CHUNK_SIZE = 300
CHUNK_OVERLAP = int(CHUNK_SIZE * 0.15)

# Pola khusus POIN INDUK: angka di awal baris (misal: "5. ..." atau "- 5. ...")
PARENT_RE = re.compile(r"^(?:[-\*•]\s*)?(\d+[\.\)])\s+(.+)$")

# Pola khusus SUB-POIN: huruf di awal baris (misal: "- a. ..." atau "a. ...")
SUB_RE = re.compile(r"^(?:[-\*•]\s*)?([a-zA-Z][\.\)])\s+(.+)$")

def _scan_hierarchy_state(
    text: str, current_parent: dict | None
) -> tuple[list[str], dict | None, bool, list[str]]:
    """
    Pindai seluruh baris dalam piece untuk mengumpulkan semua poin induk dan sub-poin.
    Returns: (found_parent_markers, latest_parent_state, starts_with_orphan_sub, found_sub_markers)

    Poin induk terakhir hanya dianggap aktif jika piece TIDAK mengandung pemisah
    paragraf (baris kosong) setelah poin tersebut. Pemisah paragraf menandakan
    poin sudah selesai, sehingga teks setelahnya (mis. paragraf penutup) tidak
    dianggap sebagai lanjutan poin.
    """
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if not lines:
        return [], current_parent, False, []

    starts_orphan_sub = SUB_RE.match(lines[0]) is not None
    found_parents: list[str] = []
    found_subs: list[str] = []
    latest_parent = current_parent

    # Lacak posisi poin induk terakhir relatif terhadap pemisah paragraf
    last_parent_after_blank = _has_blank_after_last_parent(text)

    for line in lines:
        parent_match = PARENT_RE.match(line)
        if parent_match:
            marker = parent_match.group(1)
            found_parents.append(marker)
            latest_parent = {
                "marker": marker,
                "full_line": line,
            }
            continue

        sub_match = SUB_RE.match(line)
        if sub_match:
            found_subs.append(sub_match.group(1))

    if last_parent_after_blank:
        # Poin terakhir sudah diakhiri paragraf baru -> tidak lagi aktif
        latest_parent = None

    # Hilangkan duplikat dengan tetap menjaga urutan kemunculan
    unique_parents = list(dict.fromkeys(found_parents))
    unique_subs = list(dict.fromkeys(found_subs))

    return unique_parents, latest_parent, starts_orphan_sub, unique_subs

def _has_blank_after_last_parent(text: str) -> bool:
    """
    True jika ada pemisah paragraf setelah poin induk terakhir dalam teks.
    Pemisah paragraf bisa berupa baris kosong ("\n\n") atau "  \\n"
    (dua spasi + newline, hasil normalisasi MarkdownHeaderTextSplitter).
    """
    lines = text.splitlines()
    last_parent_idx = -1
    for idx, line in enumerate(lines):
        if PARENT_RE.match(line.strip()):
            last_parent_idx = idx
    if last_parent_idx == -1:
        return False
    # Baris kosong eksplisit setelah poin terakhir
    if any(not line.strip() for line in lines[last_parent_idx + 1:]):
        return True
    # Atau baris poin terakhir diakhiri "  \n" (hard break markdown)
    last_line = lines[last_parent_idx]
    return last_line != last_line.rstrip() or text.rstrip("\n").endswith(last_line + "  ")

def chunk_markdown(markdown: str, source_file: str, doc_id : str) -> list[dict]:
    md_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=HEADERS,
        strip_headers=True,
    )
    sections = md_splitter.split_text(markdown)

    size_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=[r"\n(?=\d+[\.\)]\s)", "\n\n", "\n", r"(?<=[^\d\s])\.\s+", " ", ""],
        is_separator_regex=True,
    )

    chunks = []
    chunk_idx = 0

    for sec_idx, section in enumerate(sections):
        title = section.metadata.get("h1") or section.metadata.get("h2") or ""
        section_text = section.page_content
        pieces = size_splitter.split_documents([section])
        for piece in pieces:
            piece.metadata["source_section"] = section_text

        section_chunk_ids = []
        active_parent = None

        for piece_idx, piece in enumerate(pieces):
            body = piece.page_content.strip().lstrip(".,; ")
            if not body:
                continue

            prev_parent = active_parent
            found_parents, latest_parent, starts_orphan_sub, found_subs = _scan_hierarchy_state(
                body, active_parent
            )

            # Deteksi apakah piece sebelumnya dipisah paragraf baru di teks asli
            # (pemisah "  \n" atau "\n\n" = poin sebelumnya sudah selesai)
            parent_closed = False
            if piece_idx > 0 and prev_parent:
                prev_piece_text = pieces[piece_idx - 1].page_content
                prev_tail = prev_piece_text[-50:]
                sec_text = pieces[piece_idx - 1].metadata.get("source_section") or ""
                parent_closed = prev_piece_text != prev_piece_text.rstrip() or "\n\n" in prev_piece_text
                if not parent_closed and sec_text:
                    tail_idx = sec_text.find(prev_tail)
                    if tail_idx != -1:
                        following = sec_text[tail_idx + len(prev_tail):tail_idx + len(prev_tail) + 4]
                        parent_closed = following.startswith("  \n") or following.startswith("\n\n")
                if parent_closed:
                    # Poin sebelumnya sudah selesai -> tidak aktif lagi
                    prev_parent = None
                    latest_parent = None

            prefix_lines = []
            header_tag = title
            chunk_parents = found_parents.copy()

            if piece_idx > 0 and starts_orphan_sub and prev_parent:
                header_tag = (
                    f"{title} | Lanjutan Poin {prev_parent['marker']}"
                    if title
                    else f"Lanjutan Poin {prev_parent['marker']}"
                )
                if prev_parent["full_line"] not in body:
                    prefix_lines.append(prev_parent["full_line"])
                if prev_parent["marker"] not in chunk_parents:
                    chunk_parents.insert(0, prev_parent["marker"])

            elif piece_idx > 0 and prev_parent and not PARENT_RE.match(body.splitlines()[0].strip()):
                header_tag = (
                    f"{title} | Lanjutan Poin {prev_parent['marker']}"
                    if title
                    else f"Lanjutan Poin {prev_parent['marker']}"
                )
                if prev_parent["marker"] not in chunk_parents:
                    chunk_parents.insert(0, prev_parent["marker"])

            active_parent = latest_parent

            header_block = f"[{header_tag}]\n" if header_tag else ""
            injected_parent = ("\n".join(prefix_lines) + "\n") if prefix_lines else ""
            contextual_text = f"{header_block}{injected_parent}{body}"

            current_id = f"{doc_id}:chunk-{chunk_idx:04d}"
            section_chunk_ids.append(current_id)

            chunks.append({
                "chunk_id": current_id,
                "prev_chunk_id": None,
                "next_chunk_id": None,
                "doc_id": doc_id,
                "source_file": source_file,
                "piece_index": chunk_idx,
                "metadata": {
                        "title": title,
                        "parent_markers": chunk_parents,
                        "sub_markers": found_subs,
                    },
                "text": contextual_text,
                "char_count": len(contextual_text),
            })
            chunk_idx += 1

        start_pos = len(chunks) - len(section_chunk_ids)
        for offset in range(len(section_chunk_ids)):
            idx = start_pos + offset
            if offset > 0:
                chunks[idx]["prev_chunk_id"] = chunks[idx - 1]["chunk_id"]
            if offset < len(section_chunk_ids) - 1:
                chunks[idx]["next_chunk_id"] = chunks[idx + 1]["chunk_id"]

    return chunks

def _run_cli() -> None:
    import argparse, json, os, sys

    parser = argparse.ArgumentParser(
        description="Uji chunking langsung dari file markdown (tanpa upload/worker)."
    )
    parser.add_argument("markdown_file", help="Path ke file markdown hasil extract (mis. debug/markdown/xxx.md)")
    parser.add_argument("-o", "--output", help="Path output JSON (default: <nama_file>-chunks.json di folder yang sama)")
    parser.add_argument("--doc-id", default=None, help="doc_id yang dipakai (default: nama file tanpa ekstensi)")
    parser.add_argument("--stdout", action="store_true", help="Cetak hasil JSON ke stdout juga")
    args = parser.parse_args()

    if not os.path.isfile(args.markdown_file):
        sys.stderr.write(f"[chunking.py] file tidak ditemukan: {args.markdown_file}\n")
        sys.exit(1)

    with open(args.markdown_file, "r", encoding="utf-8") as f:
        markdown = f.read()

    doc_id = args.doc_id or os.path.splitext(os.path.basename(args.markdown_file))[0]
    chunks = chunk_markdown(markdown, source_file=args.markdown_file, doc_id=doc_id)

    output_path = args.output
    if not output_path:
        base = os.path.splitext(os.path.basename(args.markdown_file))[0]
        debug_chunks_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "debug", "chunks")
        os.makedirs(debug_chunks_dir, exist_ok=True)
        output_path = os.path.join(debug_chunks_dir, f"{base}-chunks.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=2)

    print(f"[chunking.py] {len(chunks)} chunks ditulis ke {output_path}")
    if args.stdout:
        sys.stdout.write(json.dumps(chunks, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    import sys, json

    if len(sys.argv) > 1 and not sys.argv[1].startswith("{"):
        _run_cli()
    else:
        payload = json.loads(sys.stdin.read())
        chunking = chunk_markdown(payload["markdown"], payload.get("filename", ""), payload.get("documentId", ""))
        sys.stdout.write(json.dumps(
            chunking,
            ensure_ascii=False,
        ) + "\n")
