import express, { Request, Response } from "express";
import request from "supertest";
import { validateRegister } from "../src/middleware/validation";

// Integration tests: send real HTTP requests through the validation middleware.
// The route handler is a stand-in, so no database is needed.
const app = express();
app.use(express.json());
app.post("/register", ...validateRegister, (req: Request, res: Response) => {
  res.status(201).json({ message: "passed validation" });
});

const validUser = {
  email: "client@getsolidset.com",
  password: "Secure123!",
  role: "client",
};

describe("validateRegister middleware", () => {
  it("lets a valid registration through", async () => {
    const res = await request(app).post("/register").send(validUser);
    expect(res.status).toBe(201);
  });

  it("rejects an invalid email with a 400", async () => {
    const res = await request(app)
      .post("/register")
      .send({ ...validUser, email: "not-an-email" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("rejects a password without a special character", async () => {
  const res = await request(app)
    .post("/register")
    .send({ ...validUser, password: "Secure1234" });
  expect(res.status).toBe(400);
  expect(res.body.error).toBe("Validation failed");
});

  it("rejects a role that isn't client or trainer", async () => {
    const res = await request(app)
      .post("/register")
      .send({ ...validUser, role: "admin" });
    expect(res.status).toBe(400);
  });
});