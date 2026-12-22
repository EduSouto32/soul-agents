import assert from "node:assert/strict";
import { get } from "node:http";
import { test } from "node:test";
import { serveBoard } from "./serveBoard.mjs";

const board = (live) => ({ title: "Deliver", situation: "running", live, facts: [], warnings: [], waves: [], final: { check: "c", state: null } });
async function serving(read, body) {
  const server = await serveBoard(read);
  try {
    await body(server);
  } finally {
    await server.close();
  }
}
const statusWithHost = (url, host) => new Promise((resolve, reject) => get(url, { headers: { host } }, (response) => {
  response.resume();
  resolve(response.statusCode);
}).once("error", reject));

test("serves the page and the state, on this machine only", () => serving(async () => board(true), async ({ url }) => {
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{32}\/$/);
  assert.match(await (await fetch(url)).text(), /Deliver/);
  assert.equal((await (await fetch(`${url}state`)).json()).live, true);
}));
test("without the key, with another name for the machine or to write, there is nothing", () => serving(async () => board(true), async ({ url }) => {
  assert.equal((await fetch(new URL("/", url))).status, 404);
  assert.equal((await fetch(new URL("/state", url))).status, 404);
  assert.equal(await statusWithHost(url, "evil.example"), 404);
  assert.equal((await fetch(url, { method: "POST" })).status, 404);
}));
test("a board that cannot be read now is a 503, and the next request tries again", () => {
  let reads = 0;
  return serving(async () => {
    if (reads++ === 0) throw new Error("half written");
    return board(true);
  }, async ({ url }) => {
    assert.equal((await fetch(`${url}state`)).status, 503);
    assert.equal((await fetch(`${url}state`)).status, 200);
  });
});
test("ended waits until a page has received the final board", () => {
  let live = true;
  return serving(async () => board(live), async ({ url, ended }) => {
    await (await fetch(`${url}state`)).json();
    assert.equal(await Promise.race([ended.then(() => "ended"), new Promise((resolve) => setImmediate(resolve, "waiting"))]), "waiting");
    live = false;
    await (await fetch(`${url}state`)).json();
    await ended;
  });
});
