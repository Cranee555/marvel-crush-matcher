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

// Put your images in static/stickers/. A word sticker shows until the file exists.
["POW!", "ZAP!", "BOOM!", "WOW!"].forEach((word, i) => {
  const img = new Image();
  img.className = `sticker s${i + 1}`;
  img.alt = "";
  img.onerror = () => {
    const span = document.createElement("span");
    span.className = img.className;
    span.textContent = word;
    img.replaceWith(span);
  };
  img.src = `stickers/${i + 1}.png`;
  document.getElementById("stickers").append(img);
});

function addButton(parent, label, onClick, className = "") {
  const button = document.createElement("button");
  button.textContent = label;
  button.className = className;
  button.onclick = onClick;
  parent.append(button);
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
    app.innerHTML = `<h2>Nice picks!</h2><p>Next, our AI will ask you a few yes or no questions.</p>`;
    console.log(answers); // later: send this to the Python backend
  } else {
    app.innerHTML = `<h1>MARVEL</h1><div class="script">Crush Matcher</div>
      <p>Answer a few questions and find out who your heart picks.<br>Who should we match you with?</p>
      <div class="row"></div>`;
    ["Men", "Women", "Anyone"].forEach((choice) =>
      addButton(app.querySelector(".row"), choice, () => {
        answers.matchWith = choice;
        answers.choices = [];
        location.hash = "q1";
      }));
  }
}

window.addEventListener("hashchange", render);
render();
