import test from "node:test";
import assert from "node:assert/strict";

import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";

import { registrationPasswordGuard } from "../src/lib/auth-password-guard.ts";

const BASE_URL = "http://localhost:3000";

function createTestAuth({ memoryDb, usePasswordGuard = true } = {}) {
  const db = memoryDb ?? {
    user: [],
    session: [],
    account: [],
    verification: [],
  };

  const auth = betterAuth({
    appName: "GreenBasket Password Guard Test",
    baseURL: BASE_URL,
    secret: "test-secret-0123456789abcdef0123456789abcdef",
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
    },
    ...(usePasswordGuard
      ? { hooks: { before: registrationPasswordGuard } }
      : {}),
    database: memoryAdapter(db),
  });

  return { auth, memoryDb: db };
}

function makeRequest(path, body) {
  return new Request(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      origin: BASE_URL,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

async function signUp(auth, body) {
  const response = await auth.handler(
    makeRequest("/api/auth/sign-up/email", {
      name: "Password Test User",
      role: "CUSTOMER",
      ...body,
    })
  );
  const payload = await response.json();
  return { response, payload };
}

test("accepts registration passwords that satisfy the shared rules", async () => {
  const { auth, memoryDb } = createTestAuth();

  const { response, payload } = await signUp(auth, {
    email: "valid-password@example.com",
    password: "ValidPass1",
  });

  assert.equal(response.status, 200);
  assert.equal(payload.user.email, "valid-password@example.com");
  assert.equal(memoryDb.user.length, 1);
  assert.equal(memoryDb.account.length, 1);
});

test("rejects invalid registration passwords with safe validation errors", async () => {
  const cases = [
    {
      password: "Abc12",
      expected: "at least 6 characters",
    },
    {
      password: "lowercase123",
      expected: "one uppercase letter",
    },
    {
      password: "UPPERCASE123",
      expected: "one lowercase letter",
    },
  ];

  for (const [index, { password, expected }] of cases.entries()) {
    const { auth, memoryDb } = createTestAuth();

    const { response, payload } = await signUp(auth, {
      email: `invalid-password-${index}@example.com`,
      password,
    });

    assert.equal(response.status, 400);
    assert.match(payload.message, /^Password must contain /);
    assert.ok(payload.message.includes(expected));
    assert.equal(payload.message.includes(password), false);
    assert.equal(memoryDb.user.length, 0);
    assert.equal(memoryDb.account.length, 0);
  }
});

test("keeps login compatible for existing accounts with legacy passwords", async () => {
  const legacy = createTestAuth({ usePasswordGuard: false });
  const legacyPassword = "legacypassword";
  const email = "legacy-password@example.com";

  const { response: signUpResponse } = await signUp(legacy.auth, {
    email,
    password: legacyPassword,
  });
  assert.equal(signUpResponse.status, 200);

  const guarded = createTestAuth({ memoryDb: legacy.memoryDb });
  const signInResponse = await guarded.auth.handler(
    makeRequest("/api/auth/sign-in/email", {
      email,
      password: legacyPassword,
    })
  );
  const signInPayload = await signInResponse.json();

  assert.equal(signInResponse.status, 200);
  assert.equal(signInPayload.user.email, email);
});
