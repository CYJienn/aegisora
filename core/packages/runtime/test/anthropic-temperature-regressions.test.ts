import assert from "node:assert/strict";
import test, { afterEach, beforeEach } from "node:test";

import { AnthropicProvider } from "../src/providers/anthropic-provider";
import type { ProviderRequest } from "../src/providers/base-provider";
import type { ProviderRuntimeContext } from "../src/types/context";

const runtimeCtx: ProviderRuntimeContext = {
  agentId: "agent-anthropic-temperature",
  traceId: "trace-anthropic-temperature",
  decisionId: "dec-anthropic-temperature",
  executionId: "exec-anthropic-temperature",
};

const realFetch = globalThis.fetch;
const realKey = process.env.ANTHROPIC_API_KEY;
let bodies: Array<Record<string, unknown>> = [];

beforeEach(() => {
  bodies = [];
  process.env.ANTHROPIC_API_KEY = "test-anthropic-key";
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    bodies.push(JSON.parse(String(init.body)) as Record<string, unknown>);
    return new Response(
      JSON.stringify({ content: [{ type: "text", text: "ok" }] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  if (realKey === undefined) delete process.env.ANTHROPIC_API_KEY;
  else process.env.ANTHROPIC_API_KEY = realKey;
});

async function sentBody(
  options: Partial<ProviderRequest>,
): Promise<Record<string, unknown>> {
  await new AnthropicProvider().generate(
    { model: "claude-opus-5-6", prompt: "hi", ...options },
    runtimeCtx,
  );
  assert.equal(bodies.length, 1);
  return bodies[0]!;
}

test("temperature is left out when the caller does not set it", async () => {
  // Claude 4.7 and later return a 400 for any temperature other than 1.
  assert.deepEqual(await sentBody({}), {
    model: "claude-opus-5-6",
    max_tokens: 1000,
    messages: [{ role: "user", content: "hi" }],
  });
});

test("an explicitly undefined temperature is left out", async () => {
  assert.equal("temperature" in (await sentBody({ temperature: undefined })), false);
});

for (const temperature of [0, 0.2, 1]) {
  test(`a caller-supplied temperature of ${temperature} is sent unchanged`, async () => {
    assert.equal((await sentBody({ temperature })).temperature, temperature);
  });
}
