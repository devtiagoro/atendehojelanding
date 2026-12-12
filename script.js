try {
  document.documentElement.classList.toggle(
    "light",
    localStorage.getItem("ah-theme") === "light",
  );
} catch {}
const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s),
  v = $("video"),
  mobile = matchMedia("(max-width:899px),(orientation:portrait)"),
  reduce = matchMedia("(prefers-reduced-motion:reduce)");
const themeButton = $("#theme"),
  root = document.documentElement;
function syncTheme() {
  const label = root.classList.contains("light")
    ? "Ativar modo escuro"
    : "Ativar modo claro";
  themeButton.title = label;
  themeButton.setAttribute("aria-label", label);
}
themeButton.onclick = () => {
  let light = root.classList.toggle("light");
  syncTheme();
  try {
    localStorage.setItem("ah-theme", light ? "light" : "dark");
  } catch {}
};
syncTheme();

const flow = $("#flow"),
  fine = matchMedia("(pointer:fine)");
let x = 0,
  y = 0,
  tx = 0,
  ty = 0,
  progress = 0,
  dest = 0,
  raf = 0,
  previous = 0,
  lastFrame = -1;
function schedule() {
  if (!raf && !reduce.matches && !document.hidden)
    raf = requestAnimationFrame(render);
}
function seek() {
  if (!Number.isFinite(v.duration) || v.seeking || reduce.matches) return;
  const frame = Math.round(progress * Math.round(v.duration * 24 - 1));
  if (frame === lastFrame) return;
  lastFrame = frame;
  v.currentTime = frame / 24;
}
function render(now) {
  raf = 0;
  if (reduce.matches) return;
  const k = 1 - Math.exp(-Math.min(48, previous ? now - previous : 16) / 95);
  previous = now;
  const ease = (from, to) =>
    Math.abs(to - from) < 0.0001 ? to : from + (to - from) * k;
  x = ease(x, tx);
  y = ease(y, ty);
  progress = ease(progress, dest);
  flow.style.transform =
    "translate3d(" + x + "%," + (y - progress * 3 + 1.5) + "%,0)";
  seek();
  if (x !== tx || y !== ty || progress !== dest) schedule();
  else previous = 0;
}
function track() {
  dest = Math.min(
    1,
    Math.max(
      0,
      scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight),
    ),
  );
  schedule();
}
function size() {
  document.body.style.setProperty(
    "--s",
    Math.min(innerWidth / 1672, innerHeight / 941),
  );
  track();
}
function reset() {
  tx = ty = 0;
  schedule();
}
function mode() {
  if (reduce.matches) {
    flow.style.transform = "none";
    v.removeAttribute("src");
    v.load();
    lastFrame = -1;
    v.classList.remove("loaded");
    return;
  }
  if (!v.hasAttribute("src")) v.src = "assets/ondas.mp4";
  track();
  progress = dest;
}
v.onloadeddata = () => {
  v.classList.add("loaded");
  schedule();
};
v.onseeked = seek;
addEventListener(
  "pointermove",
  (e) => {
    if (!fine.matches || e.pointerType !== "mouse" || reduce.matches) return;
    tx = (0.5 - e.clientX / innerWidth) * 4;
    ty = (0.5 - e.clientY / innerHeight) * 3;
    schedule();
  },
  { passive: true },
);
document.documentElement.addEventListener("pointerleave", reset);
addEventListener("blur", reset);
addEventListener("scroll", track, { passive: true });
addEventListener("resize", size);
addEventListener("pageshow", track);
document.addEventListener("visibilitychange", track);
reduce.onchange = mode;
new ResizeObserver(track).observe(document.body);
size();
addEventListener("DOMContentLoaded", mode);
const paths = [
  "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  "M4 5h16v16H4zM4 10h16M8 3v4m8-4v4",
  "M15 21v-2a6 5 0 0 0-12 0v2M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 5q6 3 0 7m2 3q4 1 3 6",
  "M3 6h18v14H3zM3 10h18m-6 5h3",
  "M4 10a5 5 0 0 1 8-5 5 5 0 0 1 8 8l-8 8-8-8z",
];
const icon = (i) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  paths[i] +
  '"/></svg>';
const dlg = $("dialog");
$("dialog button").onclick = () => dlg.close();
dlg.onclick = (e) => {
  if (e.target === dlg) dlg.close();
};
$("#zoom").onclick = () => {
  $("dialog img").src = $("#screen").src;
  $("dialog img").alt = $("#screen").alt;
  dlg.showModal();
};
const modules = [
  [
    "Relacionamento",
    "Veja o tempo desde a última visita de cada cliente. Escolha quem chamar e revise a sugestão de mensagem antes de enviar.",
    4,
    "assets/relacionamento.webp",
  ],
  [
    "Agenda",
    "Confira horários livres e agendamentos por profissional. Bloqueie os períodos em que sua equipe não atende.",
    1,
    "assets/agenda.webp",
  ],
  [
    "Caixa",
    "Consulte os atendimentos concluídos por data e identifique pagamentos pendentes ou parciais.",
    3,
    "assets/caixa.webp",
  ],
  [
    "Copiloto",
    "Encontre intervalos livres entre atendimentos e veja quanto poderia entrar no caixa se esses horários fossem ocupados.",
    0,
    "assets/copiloto.webp",
  ],
];
modules.forEach(([title, desc, id, src], i) => {
  const b = document.createElement("button"),
    p = document.createElement("p");
  b.innerHTML = icon(id) + title;
  p.textContent = desc;
  $("#choices").append(b, p);
  b.onclick = () => {
    all("#choices button").forEach((item, j) => {
      item.setAttribute("aria-pressed", i === j);
      item.nextElementSibling.hidden = i !== j;
    });
    $("#screen").src = src;
    $("#screen").alt = "Tela de " + title + " do AtendeHoje";
  };
});
$("#choices button").click();
const money = (n) =>
  Number(n).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
function update() {
  let n = $("#count").value,
    t = $("#ticket").value;
  $("#returns").value = n;
  $("#average").value = money(t);
  $("#result").value = money(t * n);
}
all("input").forEach((el) => (el.oninput = update));
update();
all(".contact").forEach((a) => {
  a.href =
    "https://wa.me/5534991054225?text=" +
    encodeURIComponent(
      "Olá! Vim pelo site e quero conhecer " +
        (a.dataset.topic || "o AtendeHoje em uma demonstração") +
        ".",
    );
  a.target = "_blank";
  a.rel = "noopener";
});
const areas = [...all(".panel")],
  areaNames = [...all(".tabs a")].map((el) => el.textContent);
function selectArea(i) {
  areas.forEach((panel, j) => {
    panel.hidden = i !== j;
    all(".tabs a")[j].setAttribute("aria-current", i === j);
  });
}
selectArea(0);
const linkList = (ids) =>
  ids
    .map(
      (i) =>
        '<a href="#' + areas[i].dataset.id + '">' + areaNames[i] + " ↗</a>",
    )
    .join("");
const segments = [
  [
    "Beleza e cuidados pessoais",
    "Salões, barbearias e estúdios de beleza",
    "Consulte quem já passou do intervalo habitual entre cortes ou manutenções e ofereça um horário livre.",
    [0, 1],
  ],
  [
    "Saúde e atendimento clínico",
    "Clínicas e consultórios",
    "Organize a agenda por profissional e oriente a recepção a acompanhar os prazos de retorno combinados com cada paciente.",
    [0, 1],
  ],
  [
    "Estética e bem-estar",
    "Clínicas de estética, spas e massoterapeutas",
    "Facilite o agendamento da próxima sessão com um QR Code na recepção e confira as visitas no histórico.",
    [2, 0],
  ],
  [
    "Profissionais independentes",
    "Para quem atende e administra",
    "Compartilhe seu link de agendamento e organize os horários enquanto se dedica a cada cliente.",
    [0, 2],
  ],
  [
    "Empresas e redes",
    "Equipes e múltiplas unidades",
    "Padronize a recepção, desenvolva as equipes e organize os horários de cada unidade.",
    [0, 3],
  ],
  [
    "Outros serviços",
    "Negócios com atendimento recorrente",
    "Mapeie por onde os interessados chegam e prepare a equipe para transformar a primeira conversa em uma próxima visita.",
    [1, 3],
  ],
];
segments.forEach(([title, lead, story, ids], i) => {
  const b = document.createElement("button");
  b.textContent = title;
  $("#segments").append(b);
  b.onclick = () => {
    all("#segments button").forEach((el) =>
      el.setAttribute("aria-pressed", el === b),
    );
    $("#audience").textContent = lead;
    $("#case").textContent = story;
    $("#links").innerHTML = linkList(ids);
  };
});
$("#segments button").click();
const needs = [
  [
    "Atrair novos clientes",
    [1, 2],
    "Facilite o primeiro contato. Reúna seus serviços e canais em uma página e divulgue o link onde os clientes já procuram você.",
  ],
  [
    "Converter interessados em clientes",
    [1, 4],
    "Revise as últimas conversas que terminaram sem agendamento. Treine a equipe para oferecer horários concretos e responder às dúvidas mais comuns.",
  ],
  [
    "Organizar minha agenda e operação",
    [0],
    "Comece cadastrando profissionais, serviços e horários em uma agenda compartilhada. Confira os atendimentos e pagamentos ao final do dia.",
  ],
  [
    "Melhorar o atendimento da equipe",
    [1, 3],
    "Escolha uma dúvida recorrente e simule o atendimento com a equipe. Registre as respostas mais úteis como referência.",
  ],
  [
    "Fazer meus clientes retornarem",
    [0, 1],
    "Escolha um serviço recorrente e confira quem já passou do prazo habitual. Personalize o convite para uma nova visita.",
  ],
  [
    "Automatizar o WhatsApp",
    [4, 0],
    "Organize a disponibilidade da equipe e as dúvidas mais comuns antes de automatizar a recepção. Hoje você já pode oferecer o link de agendamento.",
  ],
  [
    "Melhorar a experiência dos clientes",
    [3, 2],
    "Percorra o caminho que seu cliente faz até o atendimento. Verifique se ele consegue localizar os serviços e agendar sem pedir ajuda.",
  ],
  [
    "Entender por onde começar",
    [0, 1],
    "Durante uma semana, anote quantas pessoas entram em contato, quantas agendam e quantas voltam. Comece pela etapa com maior perda.",
  ],
];
const answer = $("#answer"),
  questions = $("#questions");
needs.forEach(([title, ids, advice]) => {
  let b = document.createElement("button");
  b.textContent = title;
  questions.append(b);
  b.onclick = () => {
    questions.hidden = true;
    answer.hidden = false;
    answer.innerHTML =
      "<div class=tag>Seu ponto de partida</div><h3>" +
      title +
      "</h3><p>" +
      advice +
      "</p><div>" +
      linkList(ids) +
      "</div>" +
      (ids.includes(4)
        ? "<p>O AtendeHoje Digital está em desenvolvimento.</p>"
        : "") +
      '<a class="pill ice" target=_blank rel=noopener href="https://wa.me/5534991054225?text=' +
      encodeURIComponent(
        "Olá! Fiz o diagnóstico do AtendeHoje. Meu desafio é " +
          title.toLowerCase() +
          ". Quero conversar sobre " +
          ids.map((i) => areaNames[i]).join(" e ") +
          ".",
      ) +
      '">Conversar sobre o resultado ↗</a><button id=again>Escolher outro desafio</button>';
    $("#again").onclick = () => {
      questions.hidden = false;
      answer.hidden = true;
      b.focus();
    };
    answer.focus({ preventScroll: true });
    answer.scrollIntoView({ block: "center" });
  };
});
const menu = $("nav"),
  toggle = $("#toggle");
function openMenu(on) {
  menu.classList.toggle("open", on);
  toggle.setAttribute("aria-expanded", on);
}
toggle.onclick = () => openMenu(!menu.classList.contains("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") openMenu(false);
});
all("dialog").forEach((d) => {
  d.querySelector("button").onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
});
$("#guide").onclick = () => $("#book").showModal();
$("#simulate").onclick = () => $("#calculator").showModal();
function route(hash) {
  const i = areas.findIndex((el) => "#" + el.dataset.id === hash);
  if (i >= 0) {
    selectArea(i);
    $("#areas").scrollIntoView({ block: "start" });
  } else if (hash === "#calculadora") $("#simulate").click();
  else if (hash === "#planos") {
    selectArea(0);
    $("#plans").open = true;
    $("#plans").scrollIntoView();
  }
}
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) openMenu(false);
  const link = e.target.closest("a");
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (link.hash === "#calculadora") {
    e.preventDefault();
    $("#simulate").click();
  } else if (link.hash && link.hash === location.hash) route(link.hash);
});
addEventListener("hashchange", () => route(location.hash));
if (location.hash) route(location.hash);
