// Every file of the README's drawings: each one in two languages and two themes. Pure function.
import { howItWorks } from "./howItWorks.mjs";
import { lifeOfAPart } from "./lifeOfAPart.mjs";
import { quota } from "./quota.mjs";
import { createSketch } from "./sketch.mjs";

/** @returns {{ file: string, svg: string }[]} */
export const renderDrawings = () => [howItWorks, lifeOfAPart, quota].flatMap(({ name, width, height, texts, draw }) =>
  Object.entries(texts).flatMap(([language, text]) => ["light", "dark"].map((theme) => {
    const sketch = createSketch({ width, height, theme, title: text.title });
    draw(sketch, text);
    return { file: `${name}-${language}-${theme}.svg`, svg: sketch.render() };
  })));
