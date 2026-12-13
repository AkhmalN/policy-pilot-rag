import { spawn } from "node:child_process";
import path from "node:path";
import config from "../config/env";

const SCRIPTS_DIR = path.resolve("scripts");

export interface PythonRunOptions {
  script: string;
  payload: {
    documentId: string;
    file_path: string;
    filename: string;
  };
  timeoutMs?: number;
}

export interface PythonResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export class PythonRunnerError extends Error {}

export async function runPythonScript<T>(
  options: PythonRunOptions,
): Promise<T> {
  const { script, payload, timeoutMs = config.PYTHON_TIMEOUT_MS } = options;
  const scriptPath = path.join(SCRIPTS_DIR, script);

  return new Promise<T>((resolve, reject) => {
    const child = spawn(
      "uv",
      ["run", "--project", SCRIPTS_DIR, "python", scriptPath],
      {
        stdio: ["pipe", "pipe", "pipe"],
      },
    );

    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(
        new PythonRunnerError(
          `Python script "${script}" timed out after ${timeoutMs}ms`,
        ),
      );
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(new PythonRunnerError(`Failed to spawn python: ${err.message}`));
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(
          new PythonRunnerError(
            `Python script "${script}" exited with code ${code}. stderr: ${stderr.trim()}`,
          ),
        );
        return;
      }

      try {
        const lastLine = stdout.trim().split("\n").pop() ?? "";
        const parsed = JSON.parse(lastLine) as PythonResult<T>;
        if (!parsed.ok) {
          reject(new PythonRunnerError(parsed.error ?? "Unknown python error"));
          return;
        }
        resolve(parsed.data as T);
      } catch {
        reject(
          new PythonRunnerError(
            `Failed to parse python output. stdout: ${stdout.trim().slice(0, 500)}`,
          ),
        );
      }
    });

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}
