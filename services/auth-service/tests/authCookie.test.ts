import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";
import { login, logout, refreshToken } from "../src/controllers/authController";
import pool from "../src/utils/db";

jest.mock("../src/utils/db", () => ({
  __esModule: true,
  default: { query: jest.fn() },
}));

const query = pool.query as jest.Mock;
const user = { id: 1, email: "a@example.com", username: null, role: "client" };

const app = express();
app.use(express.json());
app.use(cookieParser());
app.post("/api/auth/login", login);
app.post("/api/auth/refresh", refreshToken);
app.post("/api/auth/logout", logout);

describe("refresh token cookie", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-only-secret";
  });

  beforeEach(() => query.mockReset());

  it("is set on login and left out of the response body", async () => {
    const password_hash = await bcrypt.hash("Passw0rd!", 4);
    query
      .mockResolvedValueOnce({ rows: [{ ...user, password_hash }] })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: "Passw0rd!" });

    expect(res.status).toBe(200);
    expect(res.body).not.toHaveProperty("refreshToken");
    const cookie = res.headers["set-cookie"][0];
    const storedToken = query.mock.calls[1][1][1];
    expect(cookie).toContain(`refreshToken=${storedToken};`);
    expect(cookie).toContain("Max-Age=2592000");
    expect(cookie).toContain("Path=/api/auth");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
  });

  it("is what refresh reads", async () => {
    query
      .mockResolvedValueOnce({ rows: [{ user_id: user.id }] })
      .mockResolvedValueOnce({ rows: [user] });

    const res = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", "refreshToken=abc");

    expect(res.status).toBe(200);
    expect(query.mock.calls[0][1]).toEqual(["abc"]);
  });

  it("is required by refresh, even if the body has a token", async () => {
    const res = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: "abc" });

    expect(res.status).toBe(401);
    expect(query).not.toHaveBeenCalled();
  });

  it("is deleted from the database and cleared on logout", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", "refreshToken=abc");

    expect(res.status).toBe(200);
    expect(query.mock.calls[0][1]).toEqual(["abc"]);
    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toContain("refreshToken=;");
    expect(cookie).toContain("Path=/api/auth");
    expect(cookie).toContain("Expires=Thu, 01 Jan 1970");
    expect(cookie).not.toContain("Max-Age");
  });
});
