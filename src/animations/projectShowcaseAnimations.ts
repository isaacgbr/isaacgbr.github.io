// Anima a passagem entre o cartão da galeria e a imagem ampliada no modal em telas largas.
import gsap from "gsap";

export function createProjectShowcaseAnimation(
  container: HTMLElement,
  sourceElement: HTMLButtonElement,
  sourceBounds: DOMRect,
  onClose: () => void,
) {
  const panel = container.querySelector<HTMLElement>(".showcase-panel");

  const visual = container.querySelector<HTMLElement>(".showcase-visual");

  const surface = container.querySelector<HTMLElement>(
    ".showcase-panel-surface",
  );

  const information = container.querySelector<HTMLElement>(
    ".showcase-information",
  );

  const header = container.querySelector<HTMLElement>(".showcase-header");

  const scene = sourceElement.closest(".projects-scene");

  const galleryElements = scene
    ? Array.from(
        scene.querySelectorAll<HTMLElement>(
          ".projects-heading, .projects-controls, .projects-pagination, .project-card",
        ),
      ).filter((element) => element !== sourceElement)
    : [];

  const galleryCards = scene
    ? Array.from(scene.querySelectorAll<HTMLElement>(".project-card"))
    : [];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let closing = false;

  if (!panel || !visual || !surface || !information || !header) {
    return {
      close: onClose,
      destroy() {},
    };
  }

  // Compara as caixas na tela para iniciar a imagem ampliada na posição e na largura do cartão.
  const target = visual.getBoundingClientRect();

  const scale = target.width > 0 ? sourceBounds.width / target.width : 1;

  const offsetX = sourceBounds.left - target.left;
  const offsetY = sourceBounds.top - target.top;

  const context = gsap.context(() => {}, container);

  let timeline: gsap.core.Timeline | undefined;

  context.add(() => {
    // Suspende as transições dos cartões durante a animação. O contexto restaura os estilos ao sair.

    gsap.set(galleryCards, {
      transition: "none",
    });

    /* A imagem expandida substitui o card original */

    gsap.set(sourceElement, {
      visibility: "hidden",
    });

    if (reducedMotion || sourceBounds.width === 0 || target.width === 0) {
      gsap.set(galleryElements, {
        opacity: 0,
      });

      return;
    }


    gsap.set(visual, {
      x: offsetX,
      y: offsetY,
      scale,
      transformOrigin: "top left",
      force3D: false,
    });


    gsap.set([surface, header, information], {
      opacity: 0,
    });

    gsap.set(panel, {
      "--cockpit-light-opacity": 0,
    });

    gsap.set(information, {
      y: 10,
    });

    timeline = gsap.timeline({
      defaults: {
        ease: "power3.inOut",
      },
    });

    timeline
      // A imagem cresce enquanto a galeria desaparece. A moldura e os detalhes entram antes do fim da expansão.

      .to(
        galleryElements,
        {
          opacity: 0,
          duration: 0.3,
        },
        0,
      )


      .to(
        visual,
        {
          x: 0,
          y: 0,
          scale: 1,
          force3D: false,
          duration: 0.6,
        },
        0,
      )


      .to(
        surface,
        {
          opacity: 1,
          duration: 0.4,
        },
        0.25,
      )


      .to(
        panel,
        {
          "--cockpit-light-opacity": 1,
          duration: 0.4,
        },
        0.35,
      )


      .to(
        information,
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
        },
        0.45,
      )


      .to(
        header,
        {
          opacity: 1,
          duration: 0.3,
        },
        0.45,
      );
  });

  /**
   * Retorna à galeria utilizando a mesma
   * sequência em sentido inverso.
   */
  function close() {
    if (closing) return;

    closing = true;

    if (!timeline || reducedMotion) {
      onClose();
      return;
    }

    if (timeline.time() === 0) {
      onClose();
      return;
    }

    timeline.eventCallback("onReverseComplete", onClose);

    timeline.timeScale(1.25).reverse();
  }

  // O redimensionamento invalida as medidas de origem e destino usadas na animação inversa.
  function handleResize() {
    if (closing) return;

    closing = true;

    onClose();
  }

  window.addEventListener("resize", handleResize);

  return {
    close,

    destroy() {
      window.removeEventListener("resize", handleResize);

      timeline?.eventCallback("onReverseComplete", null);

      context.revert();
    },
  };
}