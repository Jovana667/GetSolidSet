import express, { Request, Response } from "express";
import request from "supertest";
import { validateCustomFood } from "../src/middleware/validation";

// Integration tests: send real HTTP requests through the custom food validation middleware.
// The route handler is a stand-in, so no database is needed.
const app = express();
app.use(express.json());
app.post("/foods", ...validateCustomFood, (req: Request, res: Response) => {
  res.status(201).json({ name: req.body.name });
});

const validFood = {
  name: "Chicken breast",
  category: "protein",
  protein_per_100g: 31,
  carbs_per_100g: 0,
  fat_per_100g: 3.6,
  calories_per_100g: 165,
};

describe("validateCustomFood middleware", () => {
  it("lets a valid custom food through", async () => {
    const res = await request(app).post("/foods").send(validFood);
    expect(res.status).toBe(201);
  });

  it("rejects a food with an empty name", async () => {
    const res = await request(app)
      .post("/foods")
      .send({ ...validFood, name: "   " });
    expect(res.status).toBe(400);
  });

  it("rejects a category that isn't on the allowed list", async () => {
    const res = await request(app)
      .post("/foods")
      .send({ ...validFood, category: "dessert" });
    expect(res.status).toBe(400);
  });

  it("rejects negative nutrition values", async () => {
    const res = await request(app)
      .post("/foods")
      .send({ ...validFood, protein_per_100g: -5 });
    expect(res.status).toBe(400);
  });

  it("rejects calories above the 1000 per 100g limit", async () => {
    const res = await request(app)
      .post("/foods")
      .send({ ...validFood, calories_per_100g: 5000 });
    expect(res.status).toBe(400);
  });

  it("rejects a nutrition value that isn't a number", async () => {
    const res = await request(app)
      .post("/foods")
      .send({ ...validFood, fat_per_100g: "lots" });
    expect(res.status).toBe(400);
  });

  it("escapes HTML in the food name to prevent XSS", async () => {
    const res = await request(app)
      .post("/foods")
      .send({ ...validFood, name: "<script>alert(1)</script>" });
    expect(res.status).toBe(201);
    expect(res.body.name).not.toContain("<script>");
  });
});