// Where each call falls on the report's timeline. The time in which no AI worked is cut down to a short pause, so an execution
// resumed the next day still shows its work. Pure function.

/** The room a pause takes, as a share of the time worked. */
const PAUSE_SHARE = 0.03;
/** Shorter idle times are part of the work: the check runs in them. */
const SHORTEST_PAUSE_MS = 5 * 60_000;

/**
 * @template {{ start: string, end: string }} C
 * @param {C[]} calls
 * @returns {{ segments: { call: C, left: number, width: number }[], pauses: { left: number, width: number, milliseconds: number }[], milliseconds: number }}
 *   left and width go from 0 to 100; milliseconds is the time shown, without the pauses
 */
export function buildTimeline(calls) {
  const timed = calls.map((call) => ({ call, start: Date.parse(call.start), end: Math.max(Date.parse(call.start), Date.parse(call.end)) })).sort((a, b) => a.start - b.start);
  if (timed.length === 0) return { segments: [], pauses: [], milliseconds: 0 };

  const stretches = []; // continuous work
  for (const { start, end } of timed) {
    const last = stretches.at(-1);
    if (last && start - last.end < SHORTEST_PAUSE_MS) last.end = Math.max(last.end, end);
    else stretches.push({ start, end });
  }
  const worked = Math.max(1, stretches.reduce((sum, { start, end }) => sum + end - start, 0));
  const pauseRoom = worked * PAUSE_SHARE;
  const percent = 100 / (worked + pauseRoom * (stretches.length - 1));

  const pauses = [];
  let offset = 0;
  stretches.forEach((stretch, index) => {
    if (index > 0) {
      pauses.push({ left: offset * percent, width: pauseRoom * percent, milliseconds: stretch.start - stretches[index - 1].end });
      offset += pauseRoom;
    }
    stretch.offset = offset;
    offset += stretch.end - stretch.start;
  });
  const segments = timed.map(({ call, start, end }) => {
    const stretch = stretches.findLast((item) => item.start <= start);
    return { call, left: (stretch.offset + start - stretch.start) * percent, width: (end - start) * percent };
  });
  return { segments, pauses, milliseconds: worked };
}
