// An SVG path through the points, with round corners. Pure function.
const CORNER = 10;

/** @param {[number, number][]} points @returns {string} */
export function roundedLine(points) {
  const middle = points.slice(1, -1).map((point, index) => `L${towards(point, points[index])} Q${point} ${towards(point, points[index + 2])}`);
  return [`M${points[0]}`, ...middle, `L${points.at(-1)}`].join(" ");
}

function towards([x, y], [otherX, otherY]) {
  const distance = Math.hypot(otherX - x, otherY - y);
  const share = distance === 0 ? 0 : Math.min(CORNER, distance / 2) / distance;
  return [x + (otherX - x) * share, y + (otherY - y) * share];
}
