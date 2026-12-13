import re
from langchain_text_splitters import (
    MarkdownHeaderTextSplitter,
    RecursiveCharacterTextSplitter,
)

HEADERS = [("#", "h1"), ("##", "h2"), ("###", "h3"), ("####", "h4")]

CHUNK_SIZE = 500
CHUNK_OVERLAP = int(CHUNK_SIZE * 0.15)

# Pola khusus POIN INDUK: angka di awal baris (misal: "5. ..." atau "- 5. ...")
PARENT_RE = re.compile(r"^(?:[-\*•]\s*)?(\d+[\.\)])\s+(.+)$")

# Pola khusus SUB-POIN: huruf di awal baris (misal: "- a. ..." atau "a. ...")
SUB_RE = re.compile(r"^(?:[-\*•]\s*)?([a-zA-Z][\.\)])\s+(.+)$")

def _slugify_doc_id(source_name: str) -> str:
    stem = source_name.lower()
    return re.sub(r"[^a-z0-9]+", "-", stem).strip("-")

def _build_breadcrumb(metadata: dict) -> str:
    levels = [metadata[key] for _, key in HEADERS if metadata.get(key)]
    return " > ".join(levels)

def _scan_hierarchy_state(
    text: str, current_parent: dict | None
) -> tuple[list[str], dict | None, bool, list[str]]:
    """
    Pindai seluruh baris dalam piece untuk mengumpulkan semua poin induk dan sub-poin.
    Returns: (found_parent_markers, latest_parent_state, starts_with_orphan_sub, found_sub_markers)
    """
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if not lines:
        return [], current_parent, False, []

    starts_orphan_sub = SUB_RE.match(lines[0]) is not None
    found_parents: list[str] = []
    found_subs: list[str] = []
    latest_parent = current_parent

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

    # Hilangkan duplikat dengan tetap menjaga urutan kemunculan
    unique_parents = list(dict.fromkeys(found_parents))
    unique_subs = list(dict.fromkeys(found_subs))

    return unique_parents, latest_parent, starts_orphan_sub, unique_subs

def chunk_markdown(markdown: str, source_file: str, doc_id : str) -> list[dict]:
    md_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=HEADERS,
        strip_headers=True,
    )
    sections = md_splitter.split_text(markdown)

    size_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=[r"\n(?=\d+[\.\)]\s)", "\n\n", "\n", r"(?<=\.)\s+", " ", ""],
        is_separator_regex=True,
    )

    chunks = []
    chunk_idx = 0

    for sec_idx, section in enumerate(sections):
        breadcrumb = _build_breadcrumb(section.metadata)
        title = section.metadata.get("h1") or section.metadata.get("h2") or ""
        pieces = size_splitter.split_documents([section])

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

            prefix_lines = []
            header_tag = breadcrumb
            chunk_parents = found_parents.copy()

            if piece_idx > 0 and starts_orphan_sub and prev_parent:
                header_tag = (
                    f"{breadcrumb} | Lanjutan Poin {prev_parent['marker']}"
                    if breadcrumb
                    else f"Lanjutan Poin {prev_parent['marker']}"
                )
                if prev_parent["full_line"] not in body:
                    prefix_lines.append(prev_parent["full_line"])
                if prev_parent["marker"] not in chunk_parents:
                    chunk_parents.insert(0, prev_parent["marker"])

            elif piece_idx > 0 and prev_parent and not PARENT_RE.match(body.splitlines()[0].strip()):
                header_tag = (
                    f"{breadcrumb} | Lanjutan Poin {prev_parent['marker']}"
                    if breadcrumb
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
                        **piece.metadata,
                        "breadcrumb": breadcrumb,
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

if __name__ == "__main__":
    import sys, json
    payload = json.loads(sys.stdin.read())
    chunking = chunk_markdown(payload["markdown"], payload.get("filename", ""), payload.get("documentId", ""))
    sys.stdout.write(json.dumps(
        chunking,
        ensure_ascii=False,
    ) + "\n")
