// The page of a board: shows it, opens a part's details and, while the execution runs, asks the local server for the changes.
const POLL_MS = 1000;
const $ = (selector) => document.querySelector(selector);
let board = JSON.parse($("#data").textContent);

function show() {
  $("#situation").textContent = board.situation;
  $("#title").textContent = board.title;
  $("#facts").replaceChildren(...board.facts.map(([label, value]) => {
    const fact = html("div", "");
    fact.append(html("dt", "", label), html("dd", "", value));
    return fact;
  }));
  $("#warnings").replaceChildren(...board.warnings.map((warning) => html("li", "", warning)));
  drawBoard($("#board"), board, openDetails);
}

function openDetails(id) {
  const part = board.waves.flat().find((item) => item.id === id);
  const rows = [
    ["State", part.state], ["Who", `${part.role}, ${part.who}`], ["Why", part.note], ["Task", part.task], ["Done when", part.done], ["After", part.dependsOn.join(", ")],
    ["Files", part.files.join("\n")], ["Review", part.review ? "Another agent reviews it" : "No review"], ["Spend", part.spend], ["Answer", part.summary], ["Log", part.log],
  ];
  const list = html("dl", "");
  for (const [label, value] of rows) if (value) list.append(html("dt", "", label), html("dd", "", value));
  const title = html("h2", "", id);
  title.id = "details-title";
  const close = html("button", "", "Close");
  close.addEventListener("click", () => $("#details").close());
  $("#details").replaceChildren(title, list, close);
  $("#details").showModal();
}

async function follow() {
  while (board.live) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    let response;
    try {
      response = await fetch("state");
    } catch {
      $("#situation").textContent = "Lost the connection: watch is no longer running. This is the last state it sent.";
      return;
    }
    if (!response.ok) continue; // the record was being written; the next one comes in a second
    board = await response.json();
    show();
  }
}

show();
follow();
