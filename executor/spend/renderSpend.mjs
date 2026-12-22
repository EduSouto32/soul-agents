// The spend of a session as text. Pure function.
import { formatCount, formatUsd, plural } from "../report/formatSpend.mjs";

const money = ({ costUsd, unpricedResponses, responses }) =>
  responses > 0 && unpricedResponses === responses ? "no price" : `~${formatUsd(costUsd)}${unpricedResponses > 0 ? "+" : ""}`;

function describe(label, sum) {
  const { input, cacheRead, cacheWrite, output } = sum.tokens;
  const prompt = input + cacheRead + cacheWrite;
  const cached = prompt > 0 ? Math.round((cacheRead / prompt) * 100) : 0;
  return `${label}: ${money(sum)}, ${plural(sum.responses, "response")}, ${formatCount(prompt)} tokens in (${cached}% from cache), ${formatCount(output)} out`;
}

const describeGroup = (label, group) => [describe(label, group), ...Object.entries(group.models).map(([model, sum]) => `  ${describe(model, sum)}`)];

/** @param {ReturnType<typeof import("./buildSpend.mjs").buildSpend>} spend @param {{ asOf: string }} prices */
export function renderSpend(spend, prices) {
  return [
    ...describeGroup("Session", spend.lead),
    ...(spend.delegated.responses > 0 ? describeGroup("Subagents", spend.delegated) : []),
    ...(spend.delegated.responses > 0 ? [describe("Total", spend.total)] : []),
    `Estimate at the API list price of ${prices.asOf}; on a subscription it is a yardstick, not a bill.`,
    ...(spend.total.unpricedResponses > 0 ? [`${plural(spend.total.unpricedResponses, "response")} of a model with no price in executor/spend/prices.json stayed out of the cost.`] : []),
  ].join("\n");
}
