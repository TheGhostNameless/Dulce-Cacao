// Anime.js 4 se carga desde CDN en index.html y regalos.html.
// Esta interfaz tipa únicamente la API que utiliza el proyecto.
interface AnimeOptions {
  opacity?: number[];
  translateY?: number[];
  scale?: number[];
  duration?: number;
  delay?: number | ((index: number) => number);
  ease?: string;
}

interface AnimeApi {
  animate(targets: Element | NodeListOf<Element>, options: AnimeOptions): void;
  stagger(amount: number): (index: number) => number;
}

interface Window {
  anime?: AnimeApi;
}

(() => {
  "use strict";

  const reducirMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const anime = window.anime;

  // Entrada del encabezado/portada con Anime.js.
  if (!reducirMovimiento && anime?.animate) {
    const { animate, stagger } = anime;
    const entrada = document.querySelectorAll(".hero-contenido > *");
    if (entrada.length) {
      animate(entrada, {
        opacity: [0, 1],
        translateY: [22, 0],
        duration: 360,
        delay: stagger(55),
        ease: "outCubic",
      });
    }
  }

  // Revelado al desplazarse: se conserva IntersectionObserver y Anime.js.
  const elementos = document.querySelectorAll(
    ".producto, .testimonio, .ingrediente, .caracteristica",
  );
  if (reducirMovimiento) return;

  if (!("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas, observer) => {
      entradas.forEach((entrada, indice) => {
        if (!entrada.isIntersecting) return;
        const elemento = entrada.target;
        elemento.classList.add("visible");
        if (anime?.animate) {
          anime.animate(elemento, {
            opacity: [0, 1],
            translateY: [26, 0],
            duration: 325,
            delay: (indice % 4) * 32.5,
            ease: "outCubic",
          });
        }
        observer.unobserve(elemento);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );

  elementos.forEach((elemento) => {
    elemento.classList.add("revelar");
    observador.observe(elemento);
  });
})();
