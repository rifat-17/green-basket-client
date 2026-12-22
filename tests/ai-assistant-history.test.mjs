import test from "node:test";
import assert from "node:assert/strict";

import {
  AI_MAX_HISTORY_MESSAGES,
  AI_MAX_MESSAGE_LENGTH,
  buildConversationHistory,
} from "../src/lib/ai-assistant-history.ts";

test("excludes failed user messages from conversation history", () => {
  const history = buildConversationHistory([
    { id: "1", role: "user", content: "Suggest apples" },
    { id: "2", role: "assistant", content: "Try Organic Honeycrisp Apples." },
    { id: "3", role: "user", content: "What about milk?", failed: true },
  ]);

  assert.deepEqual(history, [
    { role: "user", content: "Suggest apples" },
    { role: "assistant", content: "Try Organic Honeycrisp Apples." },
  ]);
});

test("maintains valid alternating user/assistant turns and drops unanswered user turns", () => {
  const history = buildConversationHistory([
    { id: "1", role: "assistant", content: "Orphan assistant greeting" },
    { id: "2", role: "user", content: "First unanswered question" },
    { id: "3", role: "user", content: "Second question" },
    { id: "4", role: "assistant", content: "Answer to second question" },
    { id: "5", role: "user", content: "Failed turn", failed: true },
    { id: "6", role: "user", content: "Trailing unanswered question" },
  ]);

  assert.deepEqual(history, [
    { role: "user", content: "Second question" },
    { role: "assistant", content: "Answer to second question" },
  ]);
});

test("enforces max history length and max message length", () => {
  const messages = [];
  for (let i = 0; i < 8; i += 1) {
    messages.push({
      id: `u-${i}`,
      role: "user",
      content: `User ${i} ${"x".repeat(AI_MAX_MESSAGE_LENGTH + 50)}`,
    });
    messages.push({
      id: `a-${i}`,
      role: "assistant",
      content: `Assistant ${i}`,
    });
  }

  const history = buildConversationHistory(messages);
  assert.equal(history.length, AI_MAX_HISTORY_MESSAGES);
  assert.equal(history[0].role, "user");
  assert.equal(history[history.length - 1].role, "assistant");
  assert.equal(history[0].content.length, AI_MAX_MESSAGE_LENGTH);
});
