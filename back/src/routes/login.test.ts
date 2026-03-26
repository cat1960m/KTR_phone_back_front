const request = require("supertest");
import { sql } from "drizzle-orm";
//const app = require("./app");
//import request from "supertest";
import { app } from "../app";
import { db, pool } from "../DB";
import { users } from "../DB/schema";
import { hashPassword } from "../utils/hash";
import { decodeToken } from "../utils/jwt";

const data = {
  email: "test@example.com",
  password: "123456",
};

describe("GET /login", () => {
  beforeAll(async () => {
    await db.execute(sql`DROP TABLE IF EXISTS users;`);
    await db.execute(
      sql` CREATE TABLE users ( id serial PRIMARY KEY, email text NOT NULL, password text NOT NULL, created_at timestamp DEFAULT now() ); `,
    );

    const hashedPassword = await hashPassword(data.password);

    await db.insert(users).values({
      email: data.email,
      password: hashedPassword,
    });
  });

  afterAll(async () => {
    await pool.end(); // closes all DB connections
 //   await new Promise(resolve => setTimeout(resolve, 50));

  });

  it("returns  new token", async () => {
    const res = await request(app).post("/login").send(data);

    expect(res.statusCode).toBe(200);
    const token = res.body.token;
    const decoded = decodeToken(token);
    expect(decoded).toEqual(
      expect.objectContaining({ user: "test@example.com" }),
    );
  });
});
