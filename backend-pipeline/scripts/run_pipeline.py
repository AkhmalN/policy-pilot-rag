import json
import os
import subprocess
import sys

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
EXTRACT_SCRIPT = os.path.join(SCRIPTS_DIR, "extract-1.py")
CHUNKING_SCRIPT = os.path.join(SCRIPTS_DIR, "chunking-1.py")
EMBEDDING_SCRIPT = os.path.join(SCRIPTS_DIR, "embedding.py")


def run_script(script: str, stdin_data: str) -> str:
    result = subprocess.run(
        [sys.executable, script],
        input=stdin_data,
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(f"{script} failed (code {result.returncode}): {result.stderr.strip()}")
    return result.stdout


def main() -> None:
    payload = json.loads(sys.stdin.read())
    try:
        extract_out = run_script(EXTRACT_SCRIPT, json.dumps(payload))
        extracted = json.loads(extract_out.strip().split("\n")[-1])
        if not extracted.get("ok"):
            raise RuntimeError(extracted.get("error", "extract.py returned ok=false"))

        markdown = extracted["data"]["markdown"]
        confidence = extracted["data"].get("confidence")
        print("chunking document")
        chunk_out = run_script(
            CHUNKING_SCRIPT,
            json.dumps({"markdown": markdown, "filename": payload.get("filename", ""), "documentId" : payload["documentId"]}),
        )
        chunks = json.loads(chunk_out)
        embed_out = run_script(EMBEDDING_SCRIPT, json.dumps({"chunks" : chunks}))
        embedded = json.loads(embed_out.strip().split("\n")[-1])
        if not embedded.get("ok"):
            raise RuntimeError(embedded.get("error", "embedding.py returned ok=false"))
        vectors = embedded["data"]
        for chunk, vector in zip(chunks, vectors):
            chunk["embedding"] = vector
        sys.stdout.write(
            json.dumps(
                {
                    "ok": True,
                    "data": {
                        "markdown": markdown,
                        "chunks": chunks,
                        "confidence": confidence,
                    },
                }
            )
            + "\n"
        )
    except Exception as exc:
        sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stderr.write(f"[run_pipeline.py] pipeline failed: {exc}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
