import test from "node:test";
import assert from "node:assert/strict";

import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { memoryAdapter } from "better-auth/adapters/memory";

import {
  enforceTrustedRoleUpdate,
  resolveProvisionedRole,
  roleAdditionalField,
  roleDatabaseHooks,
} from "../src/lib/auth-role-guard.ts";

const BASE_URL = "http://localhost:3000";

function createTestAuth() {
  const memoryDb = {
    user: [],
    session: [],
    account: [],
    verification: [],
  };

  const auth = betterAuth({
    appName: "GreenBasket Auth Test",
    baseURL: BASE_URL,
    secret: "test-secret-0123456789abcdef0123456789abcdef",
    user: {
      additionalFields: {
        role: roleAdditionalField,
      },
    },
    databaseHooks: roleDatabaseHooks,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
    },
    database: memoryAdapter(memoryDb),
  });

  return { auth, memoryDb };
}

function makeRequest(path, { method = "POST", body, cookie } = {}) {
  const headers = new Headers({
    origin: BASE_URL,
  });

  if (body !== undefined) {
    headers.set("content-type", "application/json");
  }

  if (cookie) {
    headers.set("cookie", cookie);
  }

  return new Request(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function getCookieHeader(response) {
  const cookies =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [];

  return cookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

async function signUp(auth, { email, role }) {
  const response = await auth.handler(
    makeRequest("/api/auth/sign-up/email", {
      body: {
        name: "Auth Test User",
        email,
        password: "Password123",
        role,
      },
    })
  );

  const payload = await response.json();

  return {
    response,
    payload,
    cookie: getCookieHeader(response),
  };
}

test("role is not writable through Better Auth user input", () => {
  assert.equal(roleAdditionalField.input, false);
});

for (const startingRole of ["CUSTOMER", "STORE_MANAGER"]) {
  test(`${startingRole} cannot promote themselves to ADMIN via /update-user`, async () => {
    const { auth } = createTestAuth();
    const email = `${startingRole.toLowerCase()}-promote@example.com`;

    const {
      response: signUpResponse,
      payload: signUpPayload,
      cookie,
    } = await signUp(auth, { email, role: startingRole });

    assert.equal(signUpResponse.status, 200);
    assert.equal(signUpPayload.user.role, startingRole);

    const context = await auth.$context;
    const beforeUpdate = await context.internalAdapter.findUserByEmail(email);
    assert.equal(beforeUpdate.user.role, startingRole);

    const promoteResponse = await auth.handler(
      makeRequest("/api/auth/update-user", {
        cookie,
        body: {
          name: "Attempted Promotion",
          role: "ADMIN",
        },
      })
    );

    assert.equal(promoteResponse.status, 400);
    const promotePayload = await promoteResponse.json();
    assert.equal(promotePayload.code, "FIELD_NOT_ALLOWED");

    const sessionResponse = await auth.handler(
      makeRequest("/api/auth/get-session", {
        method: "GET",
        cookie,
      })
    );
    const session = await sessionResponse.json();
    assert.equal(session.user.role, startingRole);

    const afterPromotionAttempt =
      await context.internalAdapter.findUserByEmail(email);
    assert.equal(afterPromotionAttempt.user.role, startingRole);
    assert.equal(afterPromotionAttempt.user.name, "Auth Test User");

    const allowedUpdateResponse = await auth.handler(
      makeRequest("/api/auth/update-user", {
        cookie,
        body: {
          name: "Allowed Profile Update",
        },
      })
    );

    assert.equal(allowedUpdateResponse.status, 200);

    const afterAllowedUpdate =
      await context.internalAdapter.findUserByEmail(email);
    assert.equal(afterAllowedUpdate.user.role, startingRole);
    assert.equal(afterAllowedUpdate.user.name, "Allowed Profile Update");
  });
}

test("sign-up cannot self-register as ADMIN", async () => {
  const { auth } = createTestAuth();
  const email = "admin-signup@example.com";

  const { response, payload, cookie } = await signUp(auth, {
    email,
    role: "ADMIN",
  });

  assert.equal(response.status, 200);
  assert.equal(payload.user.role, "CUSTOMER");

  const sessionResponse = await auth.handler(
    makeRequest("/api/auth/get-session", {
      method: "GET",
      cookie,
    })
  );
  const session = await sessionResponse.json();
  assert.equal(session.user.role, "CUSTOMER");

  const context = await auth.$context;
  const storedUser = await context.internalAdapter.findUserByEmail(email);
  assert.equal(storedUser.user.role, "CUSTOMER");
});

test("server-side update guard rejects role changes from endpoint requests", () => {
  assert.throws(
    () =>
      enforceTrustedRoleUpdate(
        { role: "ADMIN" },
        { path: "/update-user", body: { role: "ADMIN" } }
      ),
    (error) =>
      error instanceof APIError &&
      error.statusCode === 403 &&
      error.body?.code === "ROLE_CHANGE_NOT_ALLOWED"
  );

  assert.doesNotThrow(() =>
    enforceTrustedRoleUpdate(
      { name: "Allowed Update" },
      { path: "/update-user", body: { name: "Allowed Update" } }
    )
  );

  assert.doesNotThrow(() =>
    enforceTrustedRoleUpdate({ role: "STORE_MANAGER" }, null)
  );
});

test("trusted server-side provisioning can still assign roles", async () => {
  assert.equal(resolveProvisionedRole({ role: "ADMIN" }, null), "ADMIN");
  assert.equal(
    resolveProvisionedRole(
      { role: "CUSTOMER" },
      { path: "/sign-up/email", body: { role: "STORE_MANAGER" } }
    ),
    "STORE_MANAGER"
  );
  assert.equal(
    resolveProvisionedRole(
      { role: "CUSTOMER" },
      { path: "/sign-up/email", body: { role: "ADMIN" } }
    ),
    "CUSTOMER"
  );

  const { auth } = createTestAuth();
  const email = "server-provisioned@example.com";
  const { response } = await signUp(auth, { email, role: "CUSTOMER" });
  assert.equal(response.status, 200);

  const context = await auth.$context;
  const before = await context.internalAdapter.findUserByEmail(email);
  assert.equal(before.user.role, "CUSTOMER");

  await context.internalAdapter.updateUser(before.user.id, {
    role: "STORE_MANAGER",
  });

  const after = await context.internalAdapter.findUserByEmail(email);
  assert.equal(after.user.role, "STORE_MANAGER");
});
