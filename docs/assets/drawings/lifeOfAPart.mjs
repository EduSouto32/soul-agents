// What a part goes through before it counts as ready.
const TEXTS = {
  en: {
    title: "The life of a part", work: "The AI works", workLines: ["only on the files", "of its part"], check: "Project's check", checkLines: ["tests, build"],
    review: "Claude reviews", reviewLines: ["when the plan asks"], ready: "Ready", readyLines: ["joins the result"],
    fix: "a problem? it goes back to be fixed, once", failed: ["check failed: it stops,", "and resume tries again"], stuck: ["still not right?", "it waits for you"],
  },
  pt: {
    title: "A vida de uma parte", work: "A IA trabalha", workLines: ["só nos arquivos", "da parte dela"], check: "Verificação", checkLines: ["testes, build"],
    review: "Claude revisa", reviewLines: ["quando o plano pede"], ready: "Pronta", readyLines: ["entra no resultado"],
    fix: "achou problema? volta para corrigir, uma vez", failed: ["não passou: ela para,", "e o resume tenta de novo"], stuck: ["ainda não está certo?", "espera por você"],
  },
};

export const lifeOfAPart = {
  name: "life-of-a-part", width: 1000, height: 300, texts: TEXTS,
  draw(sketch, text) {
    sketch.box({ x: 20, y: 92, w: 190, h: 100, color: "blue", title: text.work, lines: text.workLines });
    sketch.arrow([218, 142], [272, 142]);
    sketch.box({ x: 280, y: 92, w: 190, h: 100, color: "gray", title: text.check, lines: text.checkLines });
    sketch.arrow([478, 142], [532, 142]);
    sketch.box({ x: 540, y: 92, w: 190, h: 100, color: "orange", title: text.review, lines: text.reviewLines });
    sketch.arrow([738, 142], [792, 142]);
    sketch.box({ x: 800, y: 92, w: 180, h: 100, color: "green", title: text.ready, lines: text.readyLines });
    sketch.arrow([635, 84], [115, 84], { color: "orange", bend: 24 });
    sketch.text(375, 26, [text.fix], { size: 18, color: "orange" });
    sketch.arrow([375, 200], [375, 238], { dashed: true });
    sketch.text(375, 262, text.failed, { size: 18, color: "soft" });
    sketch.arrow([635, 200], [635, 238], { color: "violet", dashed: true });
    sketch.text(635, 262, text.stuck, { size: 18, color: "violet" });
  },
};
