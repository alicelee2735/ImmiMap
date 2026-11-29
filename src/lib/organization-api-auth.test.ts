import assert from "node:assert/strict";
import test from "node:test";
import WebSocket from "ws";

import { NextRequest } from "next/server";

const ADMIN_SECRET = "test-only-admin-secret";
const ORGANIZATION_ID = "00000000-0000-4000-8000-000000000001";

let storedName = "Test Organization";
const databaseCalls: Array<{ method: string; url: string }> = [];

function organizationRow(name = storedName) {
  return {
    id: ORGANIZATION_ID,
    name,
    description: null,
    website_url: null,
    address: "1 Main Street",
    city: "Sacramento",
    state: "CA",
    lat: 38.5816,
    lng: -121.4944,
    legacy_id: null,
    org_type: null,
    pricing: null,
    thumbnail_image_url: null,
    intake_status: null,
    languages: null,
    languages_confirmed: true,
    languages_evidence: null,
    catchment_note: null,
    verified: false,
    org_services: [],
  };
}

function request(
  path: string,
  method: string,
  options: { headers?: HeadersInit; body?: string } = {},
) {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: options.headers,
    body: options.body,
  });
}

const context = { params: Promise.resolve({ id: ORGANIZATION_ID }) };

test("organization API authentication", async (t) => {
  process.env.ADMIN_SECRET = ADMIN_SECRET;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://immimap-test.supabase.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
  Object.defineProperty(globalThis, "WebSocket", {
    configurable: true,
    value: WebSocket,
  });

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    const method =
      init?.method ?? (input instanceof Request ? input.method : "GET");
    databaseCalls.push({ method, url });

    if (!url.includes("immimap-test.supabase.invalid")) {
      throw new Error(`Unexpected fetch target: ${url}`);
    }

    if (method === "POST") {
      const body = JSON.parse(String(init?.body)) as { name?: string };
      storedName = body.name ?? storedName;
      return Response.json(organizationRow(), { status: 201 });
    }

    if (method === "PATCH") {
      const body = JSON.parse(String(init?.body)) as { name?: string };
      storedName = body.name ?? storedName;
      return new Response(null, { status: 204 });
    }

    if (method === "DELETE") {
      return new Response(null, { status: 204 });
    }

    const isDetailRequest = new URL(url).searchParams.has("id");
    return Response.json(
      isDetailRequest ? organizationRow() : [organizationRow()],
    );
  }) as typeof fetch;

  const organizationsRoute = await import("../app/api/organizations/route");
  const organizationRoute = await import("../app/api/organizations/[id]/route");

  await t.test(
    "unauthenticated POST, PATCH, and DELETE return 401 without database calls",
    async () => {
      databaseCalls.length = 0;

      const post = await organizationsRoute.POST(
        request("/api/organizations", "POST", { body: "not-json" }),
      );
      const patch = await organizationRoute.PATCH(
        request(`/api/organizations/${ORGANIZATION_ID}`, "PATCH", {
          body: "not-json",
        }),
        context,
      );
      const deletion = await organizationRoute.DELETE(
        request(`/api/organizations/${ORGANIZATION_ID}`, "DELETE"),
        context,
      );

      for (const response of [post, patch, deletion]) {
        assert.equal(response.status, 401);
        assert.deepEqual(await response.json(), { error: "Unauthorized." });
      }
      assert.equal(databaseCalls.length, 0);
    },
  );

  await t.test("a valid admin header permits POST and DELETE", async () => {
    databaseCalls.length = 0;
    const headers = {
      "content-type": "application/json",
      "x-admin-secret": ADMIN_SECRET,
    };

    const post = await organizationsRoute.POST(
      request("/api/organizations", "POST", {
        headers,
        body: JSON.stringify({
          name: "Created Organization",
          city: "Sacramento",
          state: "CA",
          lat: 38.5816,
          lng: -121.4944,
        }),
      }),
    );
    assert.equal(
      post.status,
      201,
      JSON.stringify(await post.clone().json()),
    );

    const deletion = await organizationRoute.DELETE(
      request(`/api/organizations/${ORGANIZATION_ID}`, "DELETE", {
        headers: { "x-admin-secret": ADMIN_SECRET },
      }),
      context,
    );
    assert.equal(deletion.status, 200);
    assert.ok(databaseCalls.length > 0);
  });

  await t.test("a valid admin cookie permits PATCH", async () => {
    databaseCalls.length = 0;

    const response = await organizationRoute.PATCH(
      request(`/api/organizations/${ORGANIZATION_ID}`, "PATCH", {
        headers: {
          cookie: `immimap_admin=${ADMIN_SECRET}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Updated Organization" }),
      }),
      context,
    );

    assert.equal(
      response.status,
      200,
      JSON.stringify(await response.clone().json()),
    );
    assert.ok(databaseCalls.length > 0);
  });

  await t.test("an invalid admin secret is rejected without database calls", async () => {
    databaseCalls.length = 0;

    const response = await organizationsRoute.POST(
      request("/api/organizations", "POST", {
        headers: {
          "content-type": "application/json",
          "x-admin-secret": "invalid-secret",
        },
        body: JSON.stringify({ name: "Should Not Be Created" }),
      }),
    );

    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: "Unauthorized." });
    assert.equal(databaseCalls.length, 0);
  });

  await t.test("GET organization handlers remain public", async () => {
    databaseCalls.length = 0;

    const list = await organizationsRoute.GET(
      request("/api/organizations", "GET"),
    );
    const detail = await organizationRoute.GET(
      request(`/api/organizations/${ORGANIZATION_ID}`, "GET"),
      context,
    );

    assert.equal(list.status, 200, JSON.stringify(await list.clone().json()));
    assert.equal(
      detail.status,
      200,
      JSON.stringify(await detail.clone().json()),
    );
    assert.ok(databaseCalls.length > 0);
  });
});
