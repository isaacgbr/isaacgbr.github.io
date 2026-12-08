import gsap from "gsap";

/**
 * Controla a transformação entre a imagem da galeria
 * e a tela do notebook.
 */
export function createProjectShowcaseAnimation(
  container: HTMLElement,
  sourceElement: HTMLButtonElement,
  sourceBounds: DOMRect,
  onClose: () => void,
) {
  const select = gsap.utils.selector(container);

  const transition = container.querySelector<HTMLElement>(
    ".showcase-transition",
  );

  const screen = container.querySelector<HTMLElement>(
    ".showcase-device-screen",
  );

  const device = container.querySelector<HTMLElement>(".showcase-device");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let closing = false;

  /* Alternativa acessível sem animações */
  if (
    reducedMotion ||
    !transition ||
    !screen ||
    !device ||
    sourceBounds.width === 0 ||
    sourceBounds.height === 0
  ) {
    return {
      close() {
        if (closing) return;

        closing = true;
        onClose();
      },

      destroy() {
        // Nenhuma animação precisa ser removida.
      },
    };
  }

  const environment = select(".showcase-environment");
  const header = select(".showcase-header");
  const information = select(".showcase-information");

  /* Captura as dimensões da tela definitiva */
  const targetBounds = screen.getBoundingClientRect();

  /* Calcula o deslocamento da imagem */
  const offsetX = targetBounds.left - sourceBounds.left;
  const offsetY = targetBounds.top - sourceBounds.top;

  const scaleX = targetBounds.width / sourceBounds.width;
  const scaleY = targetBounds.height / sourceBounds.height;

  const context = gsap.context(() => {}, container);

  let timeline: gsap.core.Timeline;

  context.add(() => {
    /* Posiciona a imagem temporária sobre o card */
    gsap.set(transition, {
      top: sourceBounds.top,
      left: sourceBounds.left,

      width: sourceBounds.width,
      height: sourceBounds.height,

      x: 0,
      y: 0,

      scaleX: 1,
      scaleY: 1,

      transformOrigin: "top left",

      opacity: 1,
      visibility: "visible",

      borderRadius: 10,

      force3D: true,
    });

    /* Prepara o ambiente da apresentação */
    gsap.set(container, {
      "--showcase-backdrop": 0,
    });

    gsap.set(environment, {
      opacity: 0,
    });

    gsap.set(device, {
      opacity: 0,
    });

    gsap.set(screen, {
      visibility: "hidden",
    });

    gsap.set(header, {
      opacity: 0,
      y: -8,
    });

    gsap.set(information, {
      opacity: 0,
      y: 12,
    });

    /* Evita a duplicação da imagem original */
    gsap.set(sourceElement, {
      visibility: "hidden",
    });

    /* Sequência única de abertura e retorno */
    timeline = gsap.timeline({
      paused: true,

      defaults: {
        ease: "sine.inOut",
      },
    });

    /* ETAPA 01 — Isolamento da imagem */
    timeline.to(
      container,
      {
        "--showcase-backdrop": 1,
        duration: 0.22,
      },
      0,
    );

    timeline.to(
      environment,
      {
        opacity: 1,
        duration: 0.28,
      },
      0,
    );

    /* ETAPA 02 — Deslocamento da imagem */
    timeline.to(
      transition,
      {
        x: offsetX,
        y: offsetY,

        scaleX,
        scaleY,

        borderRadius: 4 / scaleX,

        duration: 0.52,

        ease: "power2.inOut",
      },
      0.28,
    );

    /* ETAPA 03 — Revelação da moldura do notebook */
    timeline.to(
      device,
      {
        opacity: 1,
        duration: 0.2,
      },
      0.8,
    );

    /* Troca as imagens na mesma posição */
    timeline.set(
      screen,
      {
        visibility: "visible",
      },
      1,
    );

    timeline.set(
      transition,
      {
        visibility: "hidden",
      },
      1,
    );

    /* ETAPA 04 — Revelação das informações */
    timeline.to(
      information,
      {
        opacity: 1,
        y: 0,

        duration: 0.24,

        ease: "power2.out",
      },
      1,
    );

    timeline.to(
      header,
      {
        opacity: 1,
        y: 0,

        duration: 0.24,

        ease: "power2.out",
      },
      1,
    );

    /* Mantém a velocidade atual */
    timeline.timeScale(1.45).play();
  });

  /**
   * Retorna à galeria utilizando a mesma
   * sequência em sentido inverso.
   */
  function close() {
    if (closing) return;

    closing = true;

    if (timeline.time() === 0) {
      onClose();
      return;
    }

    timeline.eventCallback("onReverseComplete", onClose);

    timeline.timeScale(1.45).reverse();
  }

  /* Encerra a apresentação após redimensionamento */
  function handleResize() {
    if (closing) return;

    closing = true;
    onClose();
  }

  window.addEventListener("resize", handleResize);

  return {
    close,

    /* Restaura os estilos originais */
    destroy() {
      window.removeEventListener("resize", handleResize);

      timeline?.eventCallback("onReverseComplete", null);

      context.revert();
    },
  };
}