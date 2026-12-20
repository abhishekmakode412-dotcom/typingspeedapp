const PASSAGES = {
  easy: [
    "the sun is bright and the sky is blue. we walk to the park and play with our dog. it is a good day to be outside with friends and family.",
    "i like to read books in the evening. a cup of tea and a quiet room make me happy. tomorrow i will go to the library and find a new story.",
    "my friend has a red bike. we ride it to school every morning. after class we eat lunch together and talk about our favourite games and movies.",
    "the cat sat on the warm mat and looked out of the window. birds sang in the tree. it was a calm and happy afternoon at home.",
    "we went to the market to buy fresh fruit. the apples were sweet and the mangoes were ripe. mother made a tasty drink for all of us."
  ],
  medium: [
    "Learning to type quickly is a useful skill for every student. With regular practice, your fingers will remember where each key is, and you will no longer need to look at the keyboard.",
    "Technology changes the way we live and work. Computers help us write reports, solve problems, and connect with people around the world in just a few seconds.",
    "A good habit is built one day at a time. Set a small goal, practise every morning, and track your progress. Over weeks, those small steps turn into real and lasting improvement.",
    "The internet gives students access to books, videos, and lessons from every corner of the world. Using it wisely can save time and make learning more interesting.",
    "Teamwork is important in every project. When each member shares ideas and respects the others, the group can finish the work faster and with better results."
  ],
  hard: [
    "Programming requires patience, logic, and creativity; a single missing semicolon can break an entire application! Developers debug, test, and refine code until it works flawlessly (usually after 3 or 4 attempts).",
    "In 2024, the quick brown fox jumped over 12 lazy dogs & ran 5.5 km through the forest; nobody noticed - except the owl, which watched silently from its branch.",
    "Cybersecurity experts recommend using strong passwords, e.g. 'Tr@vel#2025!', and enabling two-factor authentication; never share your login details with anyone.",
    "JavaScript's event loop handles asynchronous callbacks efficiently: first, the call stack empties; next, queued tasks run one by one (that's why timers aren't exact)."
  ]
};

const $ = id => document.getElementById(id);
const textEl = $("text"), input = $("input");
let target = "", pos = 0, errors = 0, typed = 0;
let timer = null, started = false, finished = false, total = 60, left = 60;
let best = 0;

let lastText = "";
function pickText(){
  const list = PASSAGES[$("level").value];
  let next;
  do {
    next = list[Math.floor(Math.random() * list.length)];
  } while (next === lastText && list.length > 1);
  lastText = next;
  return next;
}

function render(){
  textEl.innerHTML = "";
  for (let i = 0; i < target.length; i++){
    const s = document.createElement("span");
    s.textContent = target[i];
    s.id = "c" + i;
    textEl.appendChild(s);
  }
  textEl.children[0].className = "cur";
}

function reset(){
  clearInterval(timer);
  target = pickText();
  pos = 0; errors = 0; typed = 0;
  started = false; finished = false;
  total = left = parseInt($("time").value, 10);
  input.value = "";
  $("timeLeft").textContent = left;
  $("wpm").textContent = 0;
  $("acc").textContent = "100%";
  $("err").textContent = 0;
  $("progress").style.width = "100%";
  $("result").classList.remove("show");
  $("hint").textContent = "Click the text box and start typing. The timer starts with your first key.";
  render();
  input.focus();
}

function stats(){
  const elapsed = (total - left) || 1;
  const correctChars = pos - errorsInTyped();
  const wpm = Math.max(0, Math.round((correctChars / 5) / (elapsed / 60)));
  const acc = typed ? Math.max(0, Math.round(((typed - errors) / typed) * 100)) : 100;
  return { wpm, acc };
}

function errorsInTyped(){
  return textEl.querySelectorAll("span.bad").length;
}

function update(){
  const s = stats();
  $("wpm").textContent = s.wpm;
  $("acc").textContent = s.acc + "%";
  $("err").textContent = errors;
}

function startTimer(){
  started = true;
  $("hint").textContent = "Keep going! Backspace fixes mistakes.";
  timer = setInterval(() => {
    left--;
    $("timeLeft").textContent = left;
    $("progress").style.width = (left / total * 100) + "%";
    update();
    if (left <= 0) finish();
  }, 1000);
}

function finish(){
  if (finished) return;
  finished = true;
  clearInterval(timer);
  update();
  const s = stats();
  $("rWpm").textContent = s.wpm;
  $("rAcc").textContent = s.acc + "%";
  $("rErr").textContent = errors;
  let rank = "Beginner - keep practising!";
  if (s.wpm >= 60) rank = "Expert typist!";
  else if (s.wpm >= 40) rank = "Good speed - above average!";
  else if (s.wpm >= 25) rank = "Average - you're improving!";
  $("rank").textContent = rank;
  if (s.wpm > best){ best = s.wpm; $("best").textContent = best; }
  $("result").classList.add("show");
  input.blur();
}

function handleKey(e){
  if (finished) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.key === "Backspace"){
    e.preventDefault();
    if (pos > 0){
      textEl.children[pos].className = "";
      pos--;
      textEl.children[pos].className = "cur";
    }
    return;
  }
  if (e.key.length !== 1) return;
  e.preventDefault();

  if (!started) startTimer();

  const span = textEl.children[pos];
  typed++;
  if (e.key === target[pos]){
    span.className = "ok";
  } else {
    span.className = "bad";
    errors++;
  }
  pos++;

  if (pos >= target.length){
    finish();
    return;
  }
  textEl.children[pos].className = "cur";
  update();
}

document.addEventListener("keydown", e => {
  if (document.activeElement === input || document.activeElement === textEl) handleKey(e);
});
textEl.addEventListener("click", () => textEl.focus());
$("restart").addEventListener("click", reset);
$("again").addEventListener("click", reset);
$("time").addEventListener("change", reset);
$("level").addEventListener("change", reset);

reset();
textEl.focus();