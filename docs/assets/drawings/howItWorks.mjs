// The whole path: from what the owner asks to their branch.
const TEXTS = {
  en: {
    title: "How alma works", ask: ["“add discount", "coupons”"], you: "You", plan: "Plan", planLines: ["small parts:", "who, calls, cost"],
    approve: ["you", "approve"], copies: "each part in its own copy", rule: "the coupon rule", screen: "the coupon field", others: "OpenCode, Codex", help: "explore, back up",
    check: "Check", checkLines: ["the project's tests", "and Claude's review"], promote: "you promote", branch: "Your branch", commit: "one commit",
  },
  pt: {
    title: "Como a alma funciona", ask: ["“coloque cupom", "de desconto”"], you: "Você", plan: "Plano", planLines: ["partes pequenas:", "quem, chamadas, custo"],
    approve: ["você", "aprova"], copies: "cada parte na sua cópia", rule: "a regra do cupom", screen: "o campo do cupom", others: "OpenCode, Codex", help: "exploram, cobrem",
    check: "Conferência", checkLines: ["os testes do projeto", "e a revisão do Claude"], promote: "você promove", branch: "Sua branch", commit: "um commit só",
  },
};

export const howItWorks = {
  name: "how-it-works", width: 1000, height: 400, texts: TEXTS,
  draw(sketch, text) {
    sketch.text(88, 62, text.ask, { size: 21 });
    sketch.person(88, 140, "violet");
    sketch.text(88, 266, [text.you], { size: 21 });
    sketch.arrow([128, 180], [212, 180]);
    sketch.box({ x: 220, y: 122, w: 178, h: 116, color: "violet", title: text.plan, lines: text.planLines });
    sketch.arrow([406, 180], [492, 180], { color: "violet" });
    sketch.text(448, 142, text.approve, { size: 19, color: "violet" });
    sketch.frame(500, 24, 226, 326);
    sketch.text(613, 54, [text.copies], { size: 18, color: "soft" });
    sketch.box({ x: 520, y: 72, w: 186, h: 78, color: "orange", title: "Claude", lines: [text.rule] });
    sketch.box({ x: 520, y: 162, w: 186, h: 78, color: "blue", title: "Gemini", lines: [text.screen] });
    sketch.box({ x: 520, y: 252, w: 186, h: 78, color: "green", title: text.others, lines: [text.help] });
    sketch.arrow([734, 128], [786, 128]);
    sketch.box({ x: 794, y: 74, w: 190, h: 108, color: "orange", title: text.check, lines: text.checkLines });
    sketch.arrow([889, 190], [889, 264], { color: "violet" });
    sketch.text(877, 234, [text.promote], { size: 19, color: "violet", anchor: "end" });
    sketch.box({ x: 794, y: 272, w: 190, h: 78, color: "violet", title: text.branch, lines: [text.commit] });
  },
};
