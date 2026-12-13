import gsap from "gsap";

/**
 * Controla a expansão proporcional da imagem
 * e a revelação da cabine do projeto.
 */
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

  const target = visual.getBoundingClientRect();

  const scale = target.width > 0 ? sourceBounds.width / target.width : 1;

  const offsetX = sourceBounds.left - target.left;
  const offsetY = sourceBounds.top - target.top;

  const context = gsap.context(() => {}, container);

  let timeline: gsap.core.Timeline | undefined;

  context.add(() => {
    /* Evita conflitos entre CSS e GSAP */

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

    /* Posição inicial da imagem */

    gsap.set(visual, {
      x: offsetX,
      y: offsetY,
      scale,
      transformOrigin: "top left",
      force3D: false,
    });

    /* Oculta os elementos antes da expansão */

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
      /* Desaparecimento da galeria */

      .to(
        galleryElements,
        {
          opacity: 0,
          duration: 0.3,
        },
        0,
      )

      /* Expansão proporcional */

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

      /* Revelação da estrutura */

      .to(
        surface,
        {
          opacity: 1,
          duration: 0.4,
        },
        0.25,
      )

      /* Iluminação da cabine */

      .to(
        panel,
        {
          "--cockpit-light-opacity": 1,
          duration: 0.4,
        },
        0.35,
      )

      /* Informações do projeto */

      .to(
        information,
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
        },
        0.45,
      )

      /* Cabeçalho e fechamento */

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