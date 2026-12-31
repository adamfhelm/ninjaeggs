// Runs a prompt with the Hermes Agent CLI, using OpenRouter as its model provider.
//
// It runs in one-shot mode (`hermes -z`), which prints only the final answer and skips
// approval prompts. Because nothing asks before a tool runs, the run is limited to the
// `web` toolset (search and page extraction): no terminal, files or browser control.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Usage } from "./usage";

export async function runHermes(prompt: string): Promise<{ text: string; usage?: Usage }> {
  const cfg = useRuntimeConfig();
  if (!cfg.openrouterApiKey) throw new Error("OPENROUTER_API_KEY isn't set (add it to .env).");

  // An empty folder of its own, so no AGENTS.md or project files leak into the run.
  const workdir = await mkdtemp(join(tmpdir(), "hermes-"));
  const usageFile = join(workdir, "usage.json");

  const args = [
    "-z", prompt,
    "--provider", "openrouter",
    "-m", cfg.hermesModel,
    "-t", cfg.hermesToolsets,
    "--ignore-rules",
    "--usage-file", usageFile,
  ];

  const { stdout, stderr, code, timedOut } = await new Promise<{ stdout: string; stderr: string; code: number | null; timedOut: boolean }>((resolve, reject) => {
    // No shell: the prompt is passed as a single argument, never parsed as a command.
    const child = spawn(cfg.hermesBin, args, {
      cwd: workdir,
      env: { ...process.env, OPENROUTER_API_KEY: cfg.openrouterApiKey },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "", stderr = "", timedOut = false;
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");
    }, cfg.hermesTimeoutMs);
    child.on("error", (e: any) => {
      clearTimeout(timer);
      reject(e.code === "ENOENT" ? new Error(`Couldn't find the Hermes CLI ("${cfg.hermesBin}"). Set HERMES_BIN in .env.`) : e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code, timedOut });
    });
  }).catch(async (e) => {
    await rm(workdir, { recursive: true, force: true });
    throw e;
  });

  const usage = await readUsage(usageFile);
  await rm(workdir, { recursive: true, force: true });

  if (timedOut) throw new Error(`Hermes didn't finish within ${Math.round(cfg.hermesTimeoutMs / 1000)} s.`);
  if (code !== 0) throw new Error(`Hermes exited with code ${code}: ${tail(stderr || stdout)}`);
  const text = stdout.trim();
  if (!text) throw new Error(`Hermes returned no answer. ${tail(stderr)}`);
  return { text, usage };
}

// The usage report's field names vary by Hermes version, so read them loosely.
async function readUsage(file: string): Promise<Usage | undefined> {
  try {
    const u = JSON.parse(await readFile(file, "utf8"));
    const num = (...keys: string[]) => keys.map((k) => u[k]).find((v) => typeof v === "number");
    return {
      model: u.model,
      inputTokens: num("input_tokens", "prompt_tokens"),
      outputTokens: num("output_tokens", "completion_tokens"),
      cost: num("estimated_cost", "cost", "estimated_cost_usd") ?? null,
    };
  } catch {
    return undefined;
  }
}

const tail = (s: string) => s.trim().split("\n").slice(-5).join(" ").slice(0, 600);
