// ====== CONFIGURAÇÃO ======
// Cole aqui o link do formulário de avaliação (Google Forms/Tally). Enquanto estiver vazio, o card de avaliação fica oculto.
const CONFIG = {
  SURVEY_URL: "https://form.jotform.com/263353204498056",
  HISTORY_KEY: "simulado-g2-historico",
};

// Explicação de cada tema, exibida no início do simulado. Para editar um texto, mude aqui.
const TOPICS = {
  "Processos e Métodos Ágeis": "Como uma equipe organiza o trabalho de criar software: modelos como cascata e iterativo, Scrum, Kanban, XP e o Manifesto Ágil. Você revisa papéis, cerimônias e quando cada abordagem faz mais sentido.",
  "Engenharia de Requisitos": "É a etapa de descobrir o que o sistema precisa fazer. Cai muito a diferença entre requisitos funcionais, não funcionais e regras de negócio, além de levantamento, especificação e validação.",
  "Modelagem de Software": "Desenhar o sistema antes e durante a construção, principalmente com a UML: diagramas de classes, casos de uso, sequência e atividades, e como ler cada um deles.",
  "Testes de Software": "Como verificar se o software funciona como deveria: testes de unidade, integração, sistema e regressão, caixa-preta e caixa-branca.",
  "Qualidade de Software": "O que faz um software ser bom e como medir isso: normas e modelos de qualidade (como ISO/IEC 25010 e CMMI), métricas, revisões e inspeções.",
  "Manutenção e Configuração": "O que acontece depois da entrega: tipos de manutenção (corretiva, adaptativa, perfectiva e preventiva), refatoração, controle de versões e gerência de configuração.",
  "Arquitetura de Software": "As grandes decisões de estrutura do sistema: padrões arquiteturais (camadas, MVC, microsserviços), componentes e como eles se comunicam.",
  "Gerência de Projetos": "Planejar e acompanhar prazo, custo, escopo e riscos de um projeto de software, incluindo estimativas e cronogramas.",
};

let allQuestions = [];
let activeQuestions = [];
let currentIndex = 0;
let userAnswers = {};
let flaggedQuestions = new Set();
let secondsElapsed = 0;
let timerInterval = null;
let studyMode = false;
let examActive = false;
let onlyWrong = false;

const el = (id) => document.getElementById(id);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fonte = (q) => `${q.fonte.exame} (${q.fonte.instituicao}, ${q.fonte.ano} - Q.${q.fonte.numero_questao})`;

function imageExists(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function init() {
  el("select-subarea").addEventListener("change", updateAvailableCount);
  el("select-dificuldade").addEventListener("change", updateAvailableCount);
  el("select-qtd").addEventListener("change", updateAvailableCount);
  el("btn-iniciar").addEventListener("click", startExam);
  el("btn-prev").addEventListener("click", () => navigate(-1));
  el("btn-next").addEventListener("click", () => navigate(1));
  el("btn-flag").addEventListener("click", toggleFlag);
  el("btn-finish").addEventListener("click", finishExam);
  el("btn-restart").addEventListener("click", resetToSetup);
  el("btn-only-wrong").addEventListener("click", () => {
    onlyWrong = !onlyWrong;
    renderReview();
  });
  window.addEventListener("beforeunload", (e) => {
    if (examActive) e.preventDefault();
  });

  if (CONFIG.SURVEY_URL) el("survey-link").href = CONFIG.SURVEY_URL;
  else el("survey-box").classList.add("hidden");

  try {
    const response = await fetch("data/questoes_grupo2.json");
    if (!response.ok) throw new Error("Falha ao carregar o JSON.");
    const data = await response.json();
    // Questões cuja imagem não existe no repositório ficam de fora (evita pergunta sem figura).
    const ok = await Promise.all(data.map((q) => (q.imagem_url ? imageExists(q.imagem_url) : true)));
    const hidden = data.filter((_, i) => !ok[i]).map((q) => q.id);
    if (hidden.length) console.warn("Questões ocultas por falta de imagem:", hidden);
    allQuestions = data.filter((_, i) => ok[i]);
    fillSubareas();
    renderTopics();
    updateAvailableCount();
  } catch (error) {
    el("filter-status").textContent =
      "Não foi possível carregar as questões. Abra pelo link publicado ou por um servidor local (ex.: Live Server), não direto pelo arquivo.";
    console.error(error);
  }
  renderHistory();
}

function fillSubareas() {
  const counts = {};
  allQuestions.forEach((q) => (counts[q.subarea] = (counts[q.subarea] || 0) + 1));
  const select = el("select-subarea");
  Object.keys(counts)
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = `${s} (${counts[s]})`;
      select.appendChild(opt);
    });
}

function renderTopics() {
  const counts = {};
  allQuestions.forEach((q) => (counts[q.subarea] = (counts[q.subarea] || 0) + 1));
  const grid = el("topic-grid");
  grid.innerHTML = "";
  Object.keys(counts)
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .forEach((s) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "topic-card";
      card.dataset.subarea = s;
      card.innerHTML = `<strong>${esc(s)}</strong><span class="topic-count">${counts[s]} questão(ões)</span><span class="topic-desc">${esc(TOPICS[s] || "Questões desta subárea.")}</span>`;
      card.addEventListener("click", () => {
        const select = el("select-subarea");
        select.value = select.value === s ? "TODAS" : s;
        updateAvailableCount();
      });
      grid.appendChild(card);
    });
}

function syncTopicCards() {
  const current = el("select-subarea").value;
  document.querySelectorAll(".topic-card").forEach((c) => {
    const on = c.dataset.subarea === current;
    c.classList.toggle("active", on);
    c.setAttribute("aria-pressed", on);
  });
}

function getFilteredQuestions() {
  const subarea = el("select-subarea").value;
  const dificuldade = el("select-dificuldade").value;
  return allQuestions.filter(
    (q) =>
      (subarea === "TODAS" || q.subarea === subarea) &&
      (dificuldade === "TODOS" || q.nivel_dificuldade === dificuldade)
  );
}

function updateAvailableCount() {
  syncTopicCards();
  const filtered = getFilteredQuestions();
  const btn = el("btn-iniciar");
  const qtd = Number(el("select-qtd").value);
  if (filtered.length === 0) {
    el("filter-status").textContent = "Nenhuma questão cadastrada para este filtro.";
    btn.disabled = true;
    return;
  }
  const usadas = qtd > 0 ? Math.min(qtd, filtered.length) : filtered.length;
  el("filter-status").textContent = `${filtered.length} questão(ões) disponível(is) — o simulado terá ${usadas}, em ordem aleatória.`;
  btn.disabled = false;
}

function startExam() {
  const pool = shuffle(getFilteredQuestions());
  const qtd = Number(el("select-qtd").value);
  activeQuestions = qtd > 0 ? pool.slice(0, qtd) : pool;
  studyMode = el("select-modo").value === "estudo";
  currentIndex = 0;
  userAnswers = {};
  flaggedQuestions = new Set();
  secondsElapsed = 0;
  examActive = true;

  el("screen-setup").classList.add("hidden");
  el("screen-results").classList.add("hidden");
  el("screen-exam").classList.remove("hidden");
  el("btn-flag").classList.toggle("hidden", studyMode);

  startTimer();
  renderQuestion();
}

function startTimer() {
  clearInterval(timerInterval);
  el("timer-display").textContent = "00:00";
  timerInterval = setInterval(() => {
    secondsElapsed++;
    el("timer-display").textContent = formatTime(secondsElapsed);
  }, 1000);
}

function formatTime(totalSec) {
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function renderQuestion() {
  const q = activeQuestions[currentIndex];
  const total = activeQuestions.length;
  const answered = userAnswers[q.id];
  const locked = studyMode && !!answered;

  el("progress-text").textContent = `Questão ${currentIndex + 1} de ${total}`;
  el("progress-fill").style.width = `${((currentIndex + 1) / total) * 100}%`;
  el("question-meta").textContent = `${q.subarea} • Nível: ${q.nivel_dificuldade} • Fonte: ${fonte(q)}`;
  el("question-text").textContent = q.enunciado;

  const imgBox = el("question-image-container");
  if (q.imagem_url) {
    el("question-image").src = q.imagem_url;
    imgBox.classList.remove("hidden");
  } else {
    imgBox.classList.add("hidden");
  }

  const optionsContainer = el("options-container");
  optionsContainer.innerHTML = "";
  Object.entries(q.alternativas).forEach(([letter, text]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-item" + (answered === letter ? " selected" : "");
    if (locked) {
      btn.disabled = true;
      if (letter === q.gabarito) btn.classList.add("correct");
      else if (letter === answered) btn.classList.add("wrong");
    }
    const l = document.createElement("span");
    l.className = "option-letter";
    l.textContent = `${letter})`;
    const t = document.createElement("span");
    t.textContent = text;
    btn.append(l, t);
    btn.addEventListener("click", () => {
      userAnswers[q.id] = letter;
      renderQuestion();
    });
    optionsContainer.appendChild(btn);
  });

  const fb = el("feedback-box");
  if (locked) {
    const acertou = answered === q.gabarito;
    fb.innerHTML = `
      <p><strong>${acertou ? "Acertou! 🎉" : "Não foi dessa vez."}</strong> Gabarito: <strong>${esc(q.gabarito)}</strong>.</p>
      <p class="mt">${esc(q.justificativa.correta)}</p>
      <p class="mt"><strong>Sobre as outras alternativas:</strong> ${esc(q.justificativa.distratores)}</p>`;
    fb.classList.remove("hidden");
  } else {
    fb.classList.add("hidden");
  }

  const flagBtn = el("btn-flag");
  const isFlagged = flaggedQuestions.has(q.id);
  flagBtn.classList.toggle("active", isFlagged);
  flagBtn.textContent = isFlagged ? "Marcada para revisão" : "Marcar para revisão";

  el("btn-prev").disabled = currentIndex === 0;
  el("btn-next").disabled = currentIndex === total - 1;
  renderNavGrid();
}

function renderNavGrid() {
  const grid = el("question-nav-grid");
  grid.innerHTML = "";
  activeQuestions.forEach((q, idx) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "nav-cell";
    if (idx === currentIndex) cell.classList.add("current");
    if (flaggedQuestions.has(q.id)) cell.classList.add("flagged");
    else if (userAnswers[q.id]) cell.classList.add("answered");
    cell.textContent = idx + 1;
    cell.setAttribute("aria-label", `Ir para a questão ${idx + 1}`);
    cell.addEventListener("click", () => {
      currentIndex = idx;
      renderQuestion();
    });
    grid.appendChild(cell);
  });
}

function navigate(delta) {
  const next = currentIndex + delta;
  if (next >= 0 && next < activeQuestions.length) {
    currentIndex = next;
    renderQuestion();
  }
}

function toggleFlag() {
  const id = activeQuestions[currentIndex].id;
  if (flaggedQuestions.has(id)) flaggedQuestions.delete(id);
  else flaggedQuestions.add(id);
  renderQuestion();
}

function finishExam() {
  const unanswered = activeQuestions.filter((q) => !userAnswers[q.id]).length;
  if (unanswered > 0 && !confirm(`Você ainda possui ${unanswered} questão(ões) em branco. Deseja finalizar mesmo assim?`)) return;

  clearInterval(timerInterval);
  examActive = false;
  onlyWrong = false;
  el("screen-exam").classList.add("hidden");
  el("screen-results").classList.remove("hidden");
  window.scrollTo(0, 0);
  renderResults();
}

function renderResults() {
  let correctCount = 0;
  const stats = {};
  activeQuestions.forEach((q) => {
    stats[q.subarea] = stats[q.subarea] || { total: 0, correct: 0 };
    stats[q.subarea].total++;
    if (userAnswers[q.id] === q.gabarito) {
      correctCount++;
      stats[q.subarea].correct++;
    }
  });

  const total = activeQuestions.length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  el("score-percentage").textContent = `${pct}%`;
  el("score-summary").textContent = `${correctCount} / ${total}`;
  el("time-summary").textContent = formatTime(secondsElapsed);

  const breakdown = el("subarea-breakdown");
  breakdown.innerHTML = "";
  Object.entries(stats).forEach(([subarea, d]) => {
    const p = Math.round((d.correct / d.total) * 100);
    const div = document.createElement("div");
    div.className = "breakdown-item";
    div.innerHTML = `
      <div class="breakdown-top"><span>${esc(subarea)}</span><span>${d.correct}/${d.total} (${p}%)</span></div>
      <div class="progress-bar" style="margin-bottom:0"><div class="progress-fill" style="width:${p}%"></div></div>`;
    breakdown.appendChild(div);
  });

  saveHistory({
    data: new Date().toLocaleDateString("pt-BR"),
    pct,
    acertos: correctCount,
    total,
    tempo: formatTime(secondsElapsed),
    modo: studyMode ? "Estudo" : "Simulado",
  });
  renderReview();
}

function renderReview() {
  el("btn-only-wrong").textContent = onlyWrong ? "Mostrar todas" : "Mostrar só as erradas";
  const container = el("review-container");
  container.innerHTML = "";

  activeQuestions.forEach((q, idx) => {
    const chosen = userAnswers[q.id] || "Em branco";
    const isCorrect = chosen === q.gabarito;
    if (onlyWrong && isCorrect) return;

    const alts = Object.entries(q.alternativas)
      .map(([l, t]) => {
        const cls = l === q.gabarito ? "alt-correct" : l === chosen ? "alt-wrong" : "";
        const tag = l === q.gabarito ? " ✔ gabarito" : l === chosen ? " ✖ sua resposta" : "";
        return `<li class="${cls}"><strong>${l})</strong> ${esc(t)}<em>${tag}</em></li>`;
      })
      .join("");

    const card = document.createElement("div");
    card.className = `review-card ${isCorrect ? "correct" : "wrong"}`;
    card.innerHTML = `
      <div class="question-meta">Questão ${idx + 1} • ${esc(q.subarea)} • Fonte: ${esc(fonte(q))}</div>
      <p class="question-text"><strong>${esc(q.enunciado)}</strong></p>
      ${q.imagem_url ? `<div class="image-box"><img src="${esc(q.imagem_url)}" alt="Figura da questão" /></div>` : ""}
      <ul class="alt-list">${alts}</ul>
      <p>Sua resposta: <strong>${esc(chosen)}</strong> | ${q.gabarito_conferido === false ? "Gabarito (a conferir)" : "Gabarito oficial"}: <strong>${esc(q.gabarito)}</strong></p>
      <div class="justification-box">
        <p><strong>Justificativa da correta (${esc(q.gabarito)}):</strong> ${esc(q.justificativa.correta)}</p>
        <p class="mt"><strong>Análise dos distratores:</strong> ${esc(q.justificativa.distratores)}</p>
      </div>`;
    container.appendChild(card);
  });

  if (!container.children.length) container.innerHTML = '<p class="muted-text">Nenhuma questão errada. Mandou muito bem! 🎉</p>';
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(CONFIG.HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(entry) {
  try {
    localStorage.setItem(CONFIG.HISTORY_KEY, JSON.stringify([entry, ...loadHistory()].slice(0, 5)));
  } catch {
    /* sem localStorage: segue sem histórico */
  }
}

function renderHistory() {
  const history = loadHistory();
  const box = el("history-box");
  if (!history.length) return box.classList.add("hidden");
  box.classList.remove("hidden");
  el("history-list").innerHTML = history
    .map((e) => `<li>${esc(e.data)} • ${e.acertos}/${e.total} (${e.pct}%) • ${esc(e.modo)} • ${esc(e.tempo)}</li>`)
    .join("");
}

function resetToSetup() {
  el("screen-results").classList.add("hidden");
  el("screen-setup").classList.remove("hidden");
  renderHistory();
  window.scrollTo(0, 0);
}

document.addEventListener("DOMContentLoaded", init);
