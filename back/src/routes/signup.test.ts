const request = require("supertest");
import { sql } from "drizzle-orm";
//const app = require("./app");
//import request from "supertest";
import { app } from "../app";
import { db, pool } from "../DB";

describe("GET /signup", () => {
  beforeAll(async () => {
    await db.execute(sql`DROP TABLE IF EXISTS users;`);
    await db.execute(
      sql` CREATE TABLE users ( id serial PRIMARY KEY, email text NOT NULL, password text NOT NULL, created_at timestamp DEFAULT now() ); `,
    );
  });
   afterAll(async () => {
      await pool.end(); // closes all DB connections
    //  await new Promise(resolve => setTimeout(resolve, 50));
  
    });

  it("returns  new user", async () => {
    const res = await request(app).post("/signup").send({
      email: "test@example.com",
      password: "123456",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.objectContaining({ email : "test@example.com",
      id : 1 }));
  });
});
