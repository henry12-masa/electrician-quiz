const params = new URLSearchParams(location.search);
const type = params.get("type") || "all";
const QUESTION_LIMIT = 50;

const quizInfo = {
  refrigeration: { title: "冷凍機械責任者", desc: "冷凍サイクル、圧縮機、凝縮器、蒸発器、冷媒、安全管理、法令" },
  denken: { title: "電気主任技術者（電験）", desc: "電力、機械、理論、法規、電気設備、保護継電、計測" },
  electricalConstruction: { title: "電気工事施工管理技士", desc: "施工計画、工程管理、品質管理、安全管理、法規、電気設備工事" },
  cargoOperationManager: { title: "運行管理者（貨物）", desc: "貨物自動車運送、点呼、労務管理、運転者指導、事故防止、法令" },
  passengerOperationManager: { title: "運行管理者（旅客）", desc: "旅客自動車運送、点呼、乗務割、接客安全、事故防止、法令" },
  forklift: { title: "フォークリフト運転技能講習", desc: "荷役装置、走行操作、荷重、安定、点検、安全作業" },
  logistics: { title: "運転・物流 総合", desc: "物流管理、輸配送、倉庫、荷役、安全、法令、改善活動" }
};

const pageTitle = document.getElementById("pageTitle");
const pageDesc = document.getElementById("pageDesc");
const quizList = document.getElementById("quizList");

if (type === "all") {
  document.title = "冷凍・電気・運転物流資格クイズ";
  pageTitle.textContent = "冷凍・電気・運転物流資格クイズ";
  pageDesc.textContent = "7カテゴリ・各180問から50問ランダムで出題";
} else {
  const info = quizInfo[type] || quizInfo.refrigeration;
  document.title = info.title;
  pageTitle.textContent = info.title;
  pageDesc.textContent = info.desc;
}

quizList.innerHTML = `
  <a href="index.html" class="${type === "all" ? "active" : ""}">全カテゴリ50問</a>
  ${Object.keys(quizInfo).map(key => `
    <a href="?type=${key}" class="${type === key ? "active" : ""}">${quizInfo[key].title}</a>
  `).join("")}
`;

function normalizeQuestion(q){
  return { question: q.question || q.q, choices: q.choices || q.c, answer: q.answer || q.a, explanation: q.explanation || q.e || "" };
}
function shuffle(array){ return array.map(v => [Math.random(), v]).sort((a,b) => a[0] - b[0]).map(v => v[1]); }
function uniqueByQuestion(array){
  const seen = new Set();
  return array.filter(q => { const key = (q.question || q.q || "").trim(); if (!key || seen.has(key)) return false; seen.add(key); return true; });
}
let questions = [];
if (type === "all") {
  Object.keys(quizInfo).forEach(key => { if (window.quizData && Array.isArray(window.quizData[key])) questions.push(...window.quizData[key].map(normalizeQuestion)); });
} else { questions = window.quizData?.[type] ? window.quizData[type].map(normalizeQuestion) : []; }
questions = shuffle(uniqueByQuestion(questions)).slice(0, QUESTION_LIMIT);
let currentIndex = 0, score = 0, answered = false;
const counter = document.getElementById("counter"), scoreEl = document.getElementById("score"), questionEl = document.getElementById("question"), choicesEl = document.getElementById("choices"), resultEl = document.getElementById("result"), nextBtn = document.getElementById("nextBtn"), progressBar = document.getElementById("progressBar");
function showQuestion(){
  answered = false; resultEl.textContent = ""; nextBtn.style.display = "none";
  if (questions.length === 0) { questionEl.textContent = "問題データが読み込めませんでした"; choicesEl.innerHTML = ""; counter.textContent = "0 / 0"; scoreEl.textContent = "スコア: 0"; progressBar.style.width = "0%"; return; }
  if (currentIndex >= questions.length) { questionEl.textContent = "終了！"; choicesEl.innerHTML = ""; counter.textContent = `${questions.length} / ${questions.length}`; scoreEl.textContent = `スコア: ${score}`; resultEl.textContent = `${questions.length}問中 ${score}問正解`; progressBar.style.width = "100%"; return; }
  const q = questions[currentIndex]; counter.textContent = `${currentIndex + 1} / ${questions.length}`; scoreEl.textContent = `スコア: ${score}`; questionEl.textContent = q.question; progressBar.style.width = `${((currentIndex + 1) / questions.length) * 100}%`; choicesEl.innerHTML = "";
  q.choices.forEach(choice => { const btn = document.createElement("button"); btn.textContent = choice; btn.onclick = () => { if (answered) return; answered = true; if (choice === q.answer) { score++; resultEl.textContent = "正解！"; btn.classList.add("correct"); } else { resultEl.textContent = `不正解。正解は「${q.answer}」`; btn.classList.add("wrong"); } [...choicesEl.children].forEach(b => { b.disabled = true; if (b.textContent === q.answer) b.classList.add("correct"); }); if (q.explanation) resultEl.textContent += ` ${q.explanation}`; scoreEl.textContent = `スコア: ${score}`; setTimeout(() => { currentIndex++; showQuestion(); }, 900); }; choicesEl.appendChild(btn); });
}
nextBtn.onclick = () => { currentIndex++; showQuestion(); };
showQuestion();
