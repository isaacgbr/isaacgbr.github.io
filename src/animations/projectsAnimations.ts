import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";

gsap.registerPlugin(ScrollTrigger, Draggable);

/**
 * Controla a entrada cinematográfica da cena
 * e sua reversão durante a rolagem.
 */
export function createProjectsAnimations(container: HTMLElement) {
  const select = gsap.utils.selector(container);
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const entrance = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top 90%",
        end: "top 15%",
        scrub: 0.6,
      },
    });

    /* Revelação da iluminação ambiental */
    entrance.fromTo(
      select(".projects-environment"),
      { opacity: 0 },
      {
        opacity: 1,
        duration: 1.2,
        ease: "sine.inOut",
      },
      0,
    );

    /* Entrada suave do título */
    entrance.fromTo(
      select(".projects-heading"),
      { opacity: 0, y: 25 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power2.out",
      },
      0.1,
    );

    /* Revelação da galeria */
    entrance.fromTo(
      select(".projects-gallery"),
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power2.out",
      },
      0.25,
    );

    /* Entrada dos controles */
    entrance.fromTo(
      select(".projects-controls"),
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
      },
      0.75,
    );
  });

  return () => media.revert();
}

/**
 * Permite navegar horizontalmente pela galeria
 * utilizando o movimento de arraste do mouse.
 */
export function createProjectsDrag(
  gallery: HTMLElement,
  onNavigate: (direction: number) => void,
) {
  const track = gallery.querySelector<HTMLElement>(".projects-track");

  if (!track) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* Controla a distinção entre clique e arraste */
  let suppressClick = false;

  function handleClick(event: MouseEvent) {
    if (!suppressClick) return;

    event.preventDefault();
    event.stopPropagation();
  }

  gallery.addEventListener("click", handleClick, true);

  const [draggable] = Draggable.create(track, {
    type: "x",
    trigger: gallery,
    dragClickables: true,
    minimumMovement: 8,
    dragResistance: 0.35,

    bounds: {
      minX: -180,
      maxX: 180,
    },

    cursor: "grab",
    activeCursor: "grabbing",

    /* Prepara uma nova interação */
    onPress() {
      suppressClick = false;

      gsap.killTweensOf(track);
      gsap.set(track, { x: 0 });

      this.update();
    },

    /* Impede a abertura acidental de projetos */
    onDragStart() {
      suppressClick = true;

      gallery.classList.add("is-dragging");
    },

    /* Define o próximo projeto após o arraste */
    onDragEnd() {
      const distance = this.x;

      gallery.classList.remove("is-dragging");

      if (Math.abs(distance) >= 65) {
        onNavigate(distance < 0 ? 1 : -1);
      }

      /* Retorna suavemente ao centro */
      gsap.to(track, {
        x: 0,
        duration: reducedMotion ? 0 : 0.45,
        ease: "power3.out",
      });
    },
  });

  /* Remove eventos e animações ao desmontar */
  return () => {
    draggable.kill();

    gsap.killTweensOf(track);
    gsap.set(track, { clearProps: "transform" });

    gallery.removeEventListener("click", handleClick, true);

    gallery.classList.remove("is-dragging");
  };
}