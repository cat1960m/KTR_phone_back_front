import { init } from "detox";
import adapter from "detox/runners/jest/adapter";

jest.setTimeout(120000);

beforeAll(async () => {
  await init();
}, 120000);

afterAll(async () => {
  await adapter.afterAll();
});
