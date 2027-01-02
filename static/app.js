const questions = [
  { text: "What's your ideal weekend?", options: [
    "A spontaneous adventure", "A cozy day with my favorite people",
    "Working on my own project", "A long, deep one-on-one talk"] },
  { text: "When you're feeling down, you want them to...", options: [
    "Make me laugh", "Comfort me and listen",
    "Help me fix the problem", "Just stay quietly by my side"] },
  { text: "Which trait wins you over?", options: [
    "Cheerful and spontaneous", "Mature and protective",
    "Smart and confident", "Mysterious and intense"] },
];

const answers = { matchWith: null, choices: [] };
const app = document.getElementById("app");
let followups = [];   // questions written by the AI
let followupAnswers = [];

function addButton(parent, label, onClick, className = "") {
  const button = document.createElement("button");
  button.textContent = label;
  button.className = className;
  button.onclick = onClick;
  parent.append(button);
}

async function loadFollowups() {
  app.innerHTML = `<h2>Thinking about your answers...</h2>`;
  try {
    const response = await fetch("/api/followups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choices: answers.choices }),
    });
    if (!response.ok) throw new Error(response.status);
    followups = (await response.json()).questions;
    followupAnswers = [];
    location.hash = "f1";
  } catch (error) {
    app.innerHTML = `<h2>The AI didn't answer.</h2>`;
    addButton(app, "Try again", loadFollowups);
  }
}

function showFollowup(n) {
  app.innerHTML = `<p>Bonus question ${n + 1} of ${followups.length}</p><h2></h2><div class="row"></div>`;
  app.querySelector("h2").textContent = followups[n]; // textContent is safe for AI text
  ["Yes", "No"].forEach((reply) =>
    addButton(app.querySelector(".row"), reply, () => {
      followupAnswers[n] = { question: followups[n], reply };
      location.hash = n + 1 < followups.length ? `f${n + 2}` : "result";
    }));
  addButton(app, "Go back", () => history.back(), "back");
}

async function showResult() {
  app.innerHTML = `<h2>Finding your match...</h2>`;
  try {
    const response = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...answers, followups: followupAnswers }),
    });
    if (!response.ok) throw new Error(response.status);
    const result = await response.json();
    app.innerHTML = `<p>Your Marvel crush is</p><h2></h2><p></p><p></p>`;
    const [, why, runnerUp] = app.querySelectorAll("p");
    app.querySelector("h2").textContent = result.name;
    why.textContent = result.why;
    runnerUp.textContent = `Runner-up: ${result.runnerUp}`;
    const photo = new Image();
    photo.className = "portrait";
    photo.src = `characters/${result.image}`;
    photo.alt = result.name;
    photo.onerror = () => photo.remove(); // no file yet: show text only
    app.querySelector("h2").after(photo);
    addButton(app, "Play again", () => (location.hash = "home"));
  } catch (error) {
    app.innerHTML = `<h2>The AI didn't answer.</h2>`;
    addButton(app, "Try again", showResult);
  }
}

function render() {
  const page = location.hash.slice(1);
  const n = Number(page.slice(1)) - 1;

  if (page.startsWith("q") && questions[n] && answers.matchWith) {
    app.innerHTML = `<p>Question ${n + 1} of ${questions.length}</p><h2>${questions[n].text}</h2><div class="options"></div>`;
    questions[n].options.forEach((option) =>
      addButton(app.querySelector(".options"), option, () => {
        answers.choices[n] = option;
        location.hash = n + 1 < questions.length ? `q${n + 2}` : "done";
      }));
    addButton(app, "Go back", () => history.back(), "back");
  } else if (page === "done" && answers.choices.length === questions.length) {
    loadFollowups();
  } else if (page.startsWith("f") && followups[n]) {
    showFollowup(n);
  } else if (page === "result" && followupAnswers.length) {
    showResult();
  } else {
    app.innerHTML = `<h1>MARVEL</h1><div class="script">Crush Matcher</div>
      <p>Answer a few questions and find out who your heart picks.<br>Who should we match you with?</p>
      <div class="row"></div>`;
    ["Men", "Women", "Anyone"].forEach((choice) =>
      addButton(app.querySelector(".row"), choice, () => {
        answers.matchWith = choice;
        answers.choices = [];
        followups = [];
        followupAnswers = [];
        location.hash = "q1";
      }));
  }
}

window.addEventListener("hashchange", render);
render();
