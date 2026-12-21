import test from "node:test";
import assert from "node:assert/strict";

import { resolveDashboardCallbackPath } from "../src/lib/auth-validation.ts";

const STORE_MANAGER_BASE = "/dashboard/store-manager";

test("preserves requested Store Manager sub-route and query string", () => {
  assert.equal(
    resolveDashboardCallbackPath(
      STORE_MANAGER_BASE,
      "/dashboard/store-manager/orders"
    ),
    "/dashboard/store-manager/orders"
  );
  assert.equal(
    resolveDashboardCallbackPath(
      STORE_MANAGER_BASE,
      "/dashboard/store-manager/my-store?page=2"
    ),
    "/dashboard/store-manager/my-store?page=2"
  );
  assert.equal(
    resolveDashboardCallbackPath(STORE_MANAGER_BASE, "/dashboard/store-manager"),
    "/dashboard/store-manager"
  );
});

test("falls back to base dashboard path when header is missing or outside scope", () => {
  assert.equal(
    resolveDashboardCallbackPath(STORE_MANAGER_BASE, null),
    STORE_MANAGER_BASE
  );
  assert.equal(
    resolveDashboardCallbackPath(STORE_MANAGER_BASE, undefined),
    STORE_MANAGER_BASE
  );
  assert.equal(
    resolveDashboardCallbackPath(STORE_MANAGER_BASE, "/dashboard/admin"),
    STORE_MANAGER_BASE
  );
  assert.equal(
    resolveDashboardCallbackPath(STORE_MANAGER_BASE, "https://evil.example"),
    STORE_MANAGER_BASE
  );
  assert.equal(
    resolveDashboardCallbackPath(STORE_MANAGER_BASE, "//evil.example"),
    STORE_MANAGER_BASE
  );
});
