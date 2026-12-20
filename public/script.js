const video = document.getElementById("video");
const pausa = document.getElementById("pausa");
const retrato = matchMedia("(orientation: portrait)");
const menosMovimento = matchMedia("(prefers-reduced-motion: reduce)");
let pausadoPeloUsuario = menosMovimento.matches;

const versao = () => (retrato.matches ? "mobile" : "desktop");

// Imagem com a lâmpada acesa e o slogan, usada quando o vídeo não toca.
function mostrarImagem() {
  video.removeAttribute("src");
  video.poster = `video/${versao()}-aceso.jpg`;
  video.load();
}

function tocar() {
  video.play().catch((erro) => {
    if (erro.name !== "NotAllowedError") return;
    pausadoPeloUsuario = true;
    mostrarImagem();
    atualizarBotao();
  });
}

function carregar() {
  if (pausadoPeloUsuario) return mostrarImagem();
  video.poster = `video/${versao()}-inicio.jpg`;
  video.src = `video/${versao()}.mp4`;
  tocar();
}

function atualizarBotao() {
  pausa.hidden = false;
  pausa.classList.toggle("parado", pausadoPeloUsuario);
  pausa.setAttribute("aria-label", pausadoPeloUsuario ? "Tocar animação" : "Pausar animação");
}

pausa.addEventListener("click", () => {
  pausadoPeloUsuario = !pausadoPeloUsuario;
  if (pausadoPeloUsuario) video.pause();
  else if (video.getAttribute("src")) tocar();
  else carregar();
  atualizarBotao();
});

retrato.addEventListener("change", carregar);
carregar();
atualizarBotao();

// Economiza bateria: o vídeo só toca enquanto está visível.
new IntersectionObserver(([abertura]) => {
  if (pausadoPeloUsuario) return;
  abertura.isIntersecting ? tocar() : video.pause();
}).observe(video);

// Animações de rolagem
const raiz = document.documentElement;
const fio = document.querySelector(".servicos__fio");
const contato = document.getElementById("contato");
const flutuante = document.getElementById("flutuante");
const topo = document.querySelector(".topo");
const limitar = (n) => Math.min(1, Math.max(0, n));

if (!menosMovimento.matches) {
  raiz.classList.add("anima");
  const surgir = new IntersectionObserver((itens) => {
    for (const { target, isIntersecting } of itens) {
      if (!isIntersecting) continue;
      target.classList.add("visivel");
      surgir.unobserve(target);
    }
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".surge").forEach((el) => surgir.observe(el));
}

function aoRolar() {
  agendado = false;
  const altura = innerHeight;

  // O fundo do menu aparece aos poucos nos primeiros 160 px de rolagem.
  topo.style.setProperty("--menu", limitar(scrollY / 160));
  topo.classList.toggle("ativo", scrollY > 0);

  // A energia percorre o fio entre os serviços e acende o contato.
  const { top, height } = fio.parentElement.getBoundingClientRect();
  fio.style.setProperty("--energia", limitar((altura * 0.8 - top) / height));
  const inicioContato = contato.getBoundingClientRect().top;
  const aceso = inicioContato < altura * 0.65;
  contato.classList.toggle("aceso", aceso);

  // Sobre o amarelo, o botão fixo fica escuro para continuar visível.
  const meioBotao = altura - 50;
  flutuante.classList.toggle("escuro", aceso && inicioContato < meioBotao && inicioContato + contato.offsetHeight > meioBotao);

  if (!menosMovimento.matches) raiz.style.setProperty("--rolagem", limitar(scrollY / altura));
}

let agendado = false;
function agendar() {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(aoRolar);
}
addEventListener("scroll", agendar, { passive: true });
addEventListener("resize", agendar);
aoRolar();

// Galeria: mostra 12 fotos e abre as demais no botão
const galeria = document.getElementById("galeria");
const verTodas = document.getElementById("ver-todas");
galeria.classList.add("resumida");
verTodas.hidden = false;
verTodas.addEventListener("click", () => {
  galeria.classList.remove("resumida");
  verTodas.hidden = true;
  galeria.children[12].firstElementChild.focus({ preventScroll: true });
});

// Foto ampliada: desliza com o dedo, pelas setas ou pelo teclado
const visor = document.getElementById("visor");
const trilho = document.getElementById("trilho");
const conta = document.getElementById("conta");
const anterior = document.getElementById("anterior");
const proxima = document.getElementById("proxima");
const links = [...galeria.querySelectorAll("a")];
let atual = 0;

function montarVisor() {
  if (trilho.childElementCount) return;
  for (const link of links) {
    const foto = new Image(link.dataset.w, link.dataset.h);
    foto.alt = "";
    const legenda = document.createElement("figcaption");
    legenda.textContent = link.firstElementChild.alt;
    const figura = document.createElement("figure");
    figura.append(foto, legenda);
    trilho.append(figura);
  }
}

function atualizarVisor(indice) {
  atual = indice;
  // Carrega só a foto atual e as vizinhas.
  for (const i of [indice, indice + 1, indice - 1]) {
    const foto = trilho.children[i]?.firstElementChild;
    if (foto && !foto.getAttribute("src")) foto.src = links[i].href;
  }
  conta.textContent = `${indice + 1} de ${links.length}`;
  anterior.disabled = indice === 0;
  proxima.disabled = indice === links.length - 1;
}

function irPara(indice, comportamento = menosMovimento.matches ? "instant" : "smooth") {
  trilho.scrollTo({ left: limitar(indice / (links.length - 1)) * (links.length - 1) * trilho.clientWidth, behavior: comportamento });
}

links.forEach((link, i) => link.addEventListener("click", (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  montarVisor();
  visor.showModal();
  history.pushState({ visor: true }, ""); // o "voltar" do celular fecha a foto
  atualizarVisor(i);
  irPara(i, "instant");
}));

trilho.addEventListener("scroll", () => {
  const indice = Math.round(trilho.scrollLeft / trilho.clientWidth);
  if (visor.open && indice !== atual) atualizarVisor(indice);
}, { passive: true });
anterior.addEventListener("click", () => irPara(atual - 1));
proxima.addEventListener("click", () => irPara(atual + 1));
visor.addEventListener("keydown", (evento) => {
  if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") return;
  evento.preventDefault();
  irPara(atual + (evento.key === "ArrowRight" ? 1 : -1));
});
document.getElementById("fechar").addEventListener("click", () => visor.close());
visor.addEventListener("close", () => {
  if (history.state?.visor) history.back();
  const link = links[atual];
  if (link.offsetParent) link.focus();
});
addEventListener("popstate", () => visor.open && visor.close());
// Mantém a mesma foto ao girar o celular.
addEventListener("resize", () => visor.open && irPara(atual, "instant"));
