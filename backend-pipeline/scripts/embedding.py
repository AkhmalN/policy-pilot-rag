import os

from dotenv import load_dotenv
from openai import OpenAI
import sys, json

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "qwen3-embedding:0.6b")


def get_client() -> OpenAI:
    return OpenAI(base_url=OLLAMA_BASE_URL, api_key="ollama")


def embed(texts: list[str]) -> list[list[float]]:
    client = get_client()
    response = client.embeddings.create(model=EMBEDDING_MODEL, input=texts)
    return [item.embedding for item in response.data]


if __name__ == "__main__":
    payload = json.loads(sys.stdin.read())
    texts = [c["text"] for c in payload["chunks"]]
    try:
        vectors = embed(texts=texts)
        sys.stdout.write(json.dumps({"ok": True, "data": vectors}) + "\n")
    except Exception as exc:
        sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stderr.write(f"[embedding.py] embedding failed: {exc}\n")
        sys.exit(1)

