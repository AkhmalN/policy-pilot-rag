import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

DEEPSEEK_BASE_URL = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY")
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-flash")


def get_client() -> OpenAI:
    if not DEEPSEEK_API_KEY:
        raise RuntimeError("DEEPSEEK_API_KEY is not set (check your .env file)")
    return OpenAI(api_key=DEEPSEEK_API_KEY, base_url=DEEPSEEK_BASE_URL)


def chat(
    messages: list[dict],
    *,
    thinking: bool = False,
    reasoning_effort: str | None = None,
    stream: bool = False,
) -> str:
    client = get_client()
    kwargs: dict = {
        "model": DEEPSEEK_MODEL,
        "messages": messages,
        "stream": stream,
    }
    if thinking:
        kwargs["extra_body"] = {
            "thinking": {"type": "enabled"},
            "reasoning_effort": reasoning_effort or "high",
        }

    if stream:
        chunks: list[str] = []
        with client.chat.completions.create(**kwargs) as response:
            for event in response:
                delta = event.choices[0].delta
                if delta and delta.content:
                    chunks.append(delta.content)
        return "".join(chunks)

    response = client.chat.completions.create(**kwargs)
    return response.choices[0].message.content or ""


if __name__ == "__main__":
    answer = chat(
        [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": "Hello!"},
        ],
        thinking=True,
        reasoning_effort="high",
    )
    print(answer)
