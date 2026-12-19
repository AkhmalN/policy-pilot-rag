import os


import sys, json, httpx
import re
from dotenv import load_dotenv
load_dotenv()

DOCLING_API_URL = os.getenv("DOCLING_API_URL", "http://localhost:5001/v1/convert/file")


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
    }


def _remove_image_placeholders(markdown: str) -> str:
    """Hapus tag placeholder image dan rapikan baris kosong berlebih akibat penghapusannya."""
    text = markdown.replace("\r\n", "\n")
    text = re.sub(r"<!--\s*image\s*-->", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def main() -> None:
    payload = json.loads(sys.stdin.read())
    try:
        parsed = extract_via_docling_serve(payload["file_path"], use_ocr=False)
        clean_md = _remove_image_placeholders(parsed["markdown"])
        if len(clean_md) < 100:
            print("Invalid markdown, rotate using ocr")
            parsed = extract_via_docling_serve(payload["file_path"], use_ocr=True)
            clean_md = _remove_image_placeholders(parsed["markdown"])
        sys.stdout.write(json.dumps({"ok": True, "data": {"markdown": clean_md}}) + "\n")
    except Exception as exc:
        sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stderr.write(f"[extract-1.py] extraction failed: {exc}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
