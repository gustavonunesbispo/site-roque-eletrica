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
