import { exec } from "child_process";
import { promisify } from "util";
import { writeFile, unlink, mkdir } from "fs/promises";
import { join } from "path";
import { nanoid } from "nanoid";

const execAsync = promisify(exec);

export interface CodeExecutionResult {
  output?: string;
  error?: string;
  status: "success" | "error";
  executionTimeMs: number;
}

const EXECUTION_TIMEOUT = 30000; // 30 seconds
const MAX_OUTPUT_LENGTH = 10000; // Limit output to prevent memory issues

async function ensureTempDir() {
  const tempDir = join(process.cwd(), "temp");
  try {
    await mkdir(tempDir, { recursive: true });
  } catch (error) {
    // Directory might already exist
  }
  return tempDir;
}

export async function executeCode(
  code: string,
  language: string
): Promise<CodeExecutionResult> {
  const startTime = Date.now();
  const tempDir = await ensureTempDir();
  const fileId = nanoid();

  try {
    let command: string;
    let filePath: string;

    switch (language.toLowerCase()) {
      case "python":
      case "python3":
        filePath = join(tempDir, `${fileId}.py`);
        await writeFile(filePath, code);
        command = `python3 ${filePath}`;
        break;

      case "javascript":
      case "node":
      case "nodejs":
        filePath = join(tempDir, `${fileId}.js`);
        await writeFile(filePath, code);
        command = `node ${filePath}`;
        break;

      default:
        return {
          error: `Unsupported language: ${language}. Supported languages: Python, JavaScript/Node.js`,
          status: "error",
          executionTimeMs: Date.now() - startTime,
        };
    }

    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: EXECUTION_TIMEOUT,
        maxBuffer: MAX_OUTPUT_LENGTH,
      });

      const executionTimeMs = Date.now() - startTime;

      // Clean up temp file
      await unlink(filePath).catch(() => {});

      if (stderr && !stdout) {
        return {
          error: stderr.slice(0, MAX_OUTPUT_LENGTH),
          status: "error",
          executionTimeMs,
        };
      }

      return {
        output: stdout.slice(0, MAX_OUTPUT_LENGTH),
        error: stderr ? stderr.slice(0, MAX_OUTPUT_LENGTH) : undefined,
        status: "success",
        executionTimeMs,
      };
    } catch (execError: unknown) {
      const executionTimeMs = Date.now() - startTime;
      
      // Clean up temp file
      await unlink(filePath).catch(() => {});

      const error = execError as { message?: string; stderr?: string; code?: string };
      
      if (error.code === "ETIMEDOUT") {
        return {
          error: `Execution timed out after ${EXECUTION_TIMEOUT / 1000} seconds`,
          status: "error",
          executionTimeMs,
        };
      }

      return {
        error: (error.stderr || error.message || "Unknown execution error").slice(0, MAX_OUTPUT_LENGTH),
        status: "error",
        executionTimeMs,
      };
    }
  } catch (error: unknown) {
    const executionTimeMs = Date.now() - startTime;
    const err = error as { message?: string };
    return {
      error: err.message || "Failed to execute code",
      status: "error",
      executionTimeMs,
    };
  }
}

export function validateCode(code: string, language: string): { valid: boolean; error?: string } {
  if (!code || code.trim().length === 0) {
    return { valid: false, error: "Code cannot be empty" };
  }

  if (code.length > 50000) {
    return { valid: false, error: "Code is too long (max 50,000 characters)" };
  }

  const supportedLanguages = ["python", "python3", "javascript", "node", "nodejs"];
  if (!supportedLanguages.includes(language.toLowerCase())) {
    return {
      valid: false,
      error: `Unsupported language: ${language}. Supported: ${supportedLanguages.join(", ")}`,
    };
  }

  return { valid: true };
}
