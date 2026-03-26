const request = require("supertest");
//const app = require("./app");
//import request from "supertest";
import { app } from "./app";
const bb = "START!!";

describe("GET /", () => {
  it("returns stoo", async () => {
    const res = await request(app).get("/stop");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ Message: "STOP!!" });
  });

  it("returns start", async () => {
    const res = await request(app).get("/start");
    expect(res.statusCode).toBe(200);
    expect(res.text).toEqual('"START!!"');
  });
});
//
