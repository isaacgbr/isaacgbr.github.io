// Configura a entrada da galeria e traduz o arraste horizontal em mudanças de projeto.
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";

import { reducedMotionQuery } from "../hooks/useMediaQuery";
import { createAnimatedContent } from "./animatedContent";

gsap.registerPlugin(Draggable);

export function createProjectsAnimations(container: HTMLElement) {
  return createAnimatedContent(
    container,
    ".projects-heading, .projects-gallery, .projects-controls, .projects-pagination",
    {
      distance: 18,
      duration: 0.8,
      stagger: 0.12,
      blur: 0,
    },
  );
}

/**
 * Permite navegar horizontalmente pela galeria
 * com arraste por toque ou mouse.
 */
export function createProjectsDrag(
  gallery: HTMLElement,
  onNavigate: (direction: number) => void,
) {
  const track = gallery.querySelector<HTMLElement>(".projects-track");

  if (!track) return;

  const reducedMotion = window.matchMedia(reducedMotionQuery);

  let suppressClick = false;

  // Bloqueia o clique após o arraste, preservando a ativação pelo teclado, que chega com event.detail igual a zero.
  function handleClick(event: MouseEvent) {
    if (!suppressClick || event.detail === 0) return;

    event.preventDefault();
    event.stopPropagation();
  }

  gallery.addEventListener("click", handleClick, true);

  // O GSAP desloca a trilha inteira enquanto o CSS posiciona cada cartão em relação ao centro.
  const [draggable] = Draggable.create(track, {
    type: "x",
    trigger: gallery,
    dragClickables: true,
    allowNativeTouchScrolling: true,
    minimumMovement: 8,
    dragResistance: 0.35,

    bounds: {
      minX: -180,
      maxX: 180,
    },

    cursor: "grab",
    activeCursor: "grabbing",

    onPress() {
      suppressClick = false;

      gsap.killTweensOf(track);
      gsap.set(track, { x: 0 });

      this.update();
    },

    onDragStart() {
      suppressClick = true;

      gallery.classList.add("is-dragging");
    },

    onDragEnd() {
      const distance = this.x;

      gallery.classList.remove("is-dragging");

      // Só muda a seleção ao cruzar o limite de 65 px. A trilha sempre retorna à origem.
      if (Math.abs(distance) >= 65) {
        onNavigate(distance < 0 ? 1 : -1);
      }

      gsap.to(track, {
        x: 0,
        duration: reducedMotion.matches ? 0 : 0.45,
        ease: "power3.out",
      });
    },
  });

  return () => {
    draggable.kill();

    gsap.killTweensOf(track);

    gsap.set(track, {
      clearProps: "transform",
    });

    gallery.removeEventListener("click", handleClick, true);

    gallery.classList.remove("is-dragging");
  };
}