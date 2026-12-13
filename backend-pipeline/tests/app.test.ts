import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import { prisma } from "../src/config/prisma";
import bcrypt from "bcryptjs";

let app: Awaited<ReturnType<typeof buildApp>>;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();
});

beforeEach(async () => {
  await prisma.user.deleteMany();
  const passwordHash = await bcrypt.hash("password123", 10);
  await prisma.user.createMany({
    data: [
      { id: 1, name: "Alice", email: "alice@example.com", passwordHash },
      { id: 2, name: "Bob", email: "bob@example.com", passwordHash },
    ],
  });
  await prisma.$executeRawUnsafe(
    "SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users))",
  );
});

afterAll(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe("GET /api/health", () => {
  it("returns ok", async () => {
    const res = await app.inject({ method: "GET", url: "/api/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: "ok" });
  });
});

describe("GET /api/users", () => {
  it("returns list of users", async () => {
    const res = await app.inject({ method: "GET", url: "/api/users" });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });
});

describe("POST /api/users", () => {
  it("creates a user with hashed password", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/users",
      payload: {
        name: "Test User",
        email: "test@example.com",
        password: "secret123",
      },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().data).toMatchObject({
      name: "Test User",
      email: "test@example.com",
    });
    expect(res.json().data.passwordHash).toBeUndefined();

    const dbUser = await prisma.user.findUnique({
      where: { email: "test@example.com" },
    });
    expect(dbUser?.passwordHash).not.toBe("secret123");
    expect(dbUser?.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it("rejects duplicate email", async () => {
    await app.inject({
      method: "POST",
      url: "/api/users",
      payload: {
        name: "Test User",
        email: "test@example.com",
        password: "secret123",
      },
    });
    const res = await app.inject({
      method: "POST",
      url: "/api/users",
      payload: {
        name: "Test User",
        email: "test@example.com",
        password: "secret123",
      },
    });
    expect(res.statusCode).toBe(409);
  });

  it("rejects invalid payload", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/users",
      payload: { name: "x" },
    });
    expect(res.statusCode).toBe(400);
  });
});

describe("GET /api/users/:id", () => {
  it("returns 404 for unknown id", async () => {
    const res = await app.inject({ method: "GET", url: "/api/users/9999" });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toMatchObject({ success: false });
  });
});

describe("POST /api/auth", () => {
  it("registers a new user", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        name: "Charlie",
        email: "charlie@example.com",
        password: "secret123",
      },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().data.token).toBeTruthy();
  });

  it("rejects duplicate email on register", async () => {
    await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        name: "Charlie",
        email: "charlie@example.com",
        password: "secret123",
      },
    });
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        name: "Charlie",
        email: "charlie@example.com",
        password: "secret123",
      },
    });
    expect(res.statusCode).toBe(409);
  });

  it("returns token for valid credentials", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "alice@example.com", password: "password123" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().data.token).toBeTruthy();
  });

  it("returns 401 for invalid credentials", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "alice@example.com", password: "wrong-password" },
    });
    expect(res.statusCode).toBe(401);
  });
});

describe("GET /api/users/me", () => {
  it("requires auth", async () => {
    const res = await app.inject({ method: "GET", url: "/api/users/me" });
    expect(res.statusCode).toBe(401);
  });

  it("returns current user with valid token", async () => {
    const login = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "alice@example.com", password: "password123" },
    });
    const token = login.json().data.token;

    const res = await app.inject({
      method: "GET",
      url: "/api/users/me",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().data).toMatchObject({ id: 1, name: "Alice" });
  });
});
