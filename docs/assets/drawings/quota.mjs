// Who takes over when an AI reaches its quota limit.
const TEXTS = {
  en: {
    title: "When an AI reaches its limit", limit: "at its limit", volume: ["Screens and", "repetitive work"], explore: ["Exploring", "the code"], critical: ["Rules, data", "and review"],
    alternate: "taking turns", wait: "Waits", waitLines: ["until the quota is back"], first: "starts here",
  },
  pt: {
    title: "Quando uma IA chega ao limite", limit: "no limite", volume: ["Telas e trabalho", "repetitivo"], explore: ["Explorar", "o código"], critical: ["Regras, dados", "e revisão"],
    alternate: "alternando", wait: "Espera", waitLines: ["até a cota voltar"], first: "começa aqui",
  },
};
const ROWS = [30, 140, 250];
const COLUMNS = [215, 485, 755];
const WIDTH = 190;
const HEIGHT = 76;

export const quota = {
  name: "quota", width: 1000, height: 350, texts: TEXTS,
  draw(sketch, text) {
    const box = (row, column, color, title, lines) => sketch.box({ x: COLUMNS[column], y: ROWS[row], w: WIDTH, h: HEIGHT, color, title, lines });
    const next = (row, column) => {
      const [from, y] = [COLUMNS[column] + WIDTH + 6, ROWS[row] + HEIGHT / 2];
      sketch.arrow([from, y], [COLUMNS[column + 1] - 8, y], { dashed: true });
      sketch.text(from + 33, y - 12, [text.limit], { size: 16, color: "soft" });
    };
    [text.volume, text.explore, text.critical].forEach((lines, row) => sketch.text(195, ROWS[row] + 34, lines, { anchor: "end" }));
    box(0, 0, "blue", "Gemini", [text.first]);
    next(0, 0);
    box(0, 1, "green", "Codex");
    next(0, 1);
    box(0, 2, "orange", "Claude");
    box(1, 0, "blue", "Gemini + OpenCode", [text.alternate]);
    next(1, 0);
    box(1, 1, "gray", "OpenCode");
    sketch.arrow([COLUMNS[1] + WIDTH + 6, ROWS[1] + HEIGHT / 2], [COLUMNS[2] - 8, ROWS[1] + HEIGHT / 2], { dashed: true });
    box(1, 2, "green", "Codex");
    box(2, 0, "orange", "Claude", [text.first]);
    next(2, 0);
    box(2, 1, "violet", text.wait, text.waitLines);
  },
};
