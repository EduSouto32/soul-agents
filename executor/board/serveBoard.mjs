// Serves a live board to this machine only, and only to whoever has the address: it carries a random key. Read-only.
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { boardPage } from "./boardPage.mjs";

const HOST = "127.0.0.1";
const HEADERS = Object.freeze({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY" });

/**
 * @param {() => Promise<import("./previewBoard.mjs").Board>} readBoard
 * @returns {Promise<{ url: string, ended: Promise<void>, close: () => Promise<void> }>} ended: a page received the board of an execution that is over
 */
export async function serveBoard(readBoard) {
  const root = `/${randomBytes(16).toString("hex")}/`;
  const { promise: ended, resolve: end } = Promise.withResolvers();
  const answers = {
    [root]: { type: "text/html; charset=utf-8", render: boardPage },
    [`${root}state`]: { type: "application/json", render: JSON.stringify },
  };
  const server = createServer(async (request, response) => {
    const answer = Object.hasOwn(answers, request.url) ? answers[request.url] : null;
    // The Host check stops a site that points its own name at this machine.
    if (!answer || request.method !== "GET" || request.headers.host !== `${HOST}:${server.address().port}`) return response.writeHead(404, HEADERS).end();
    try {
      const board = await readBoard();
      if (!board.live) response.once("finish", end);
      response.writeHead(200, { ...HEADERS, "Content-Type": answer.type }).end(answer.render(board));
    } catch (error) {
      response.writeHead(503, { ...HEADERS, "Content-Type": "text/plain; charset=utf-8" }).end(error.message);
    }
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, HOST, resolve));
  return {
    url: `http://${HOST}:${server.address().port}${root}`, ended,
    close: () => new Promise((resolve) => {
      server.close(() => resolve());
      server.closeAllConnections();
    }),
  };
}
