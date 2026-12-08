import gsap from "gsap";

/**
 * Controla a abertura cinematográfica por sombras,
 * iluminação e revelação progressiva da identidade.
 */
export function createHeroAnimations(container: HTMLElement) {
  const select = gsap.utils.selector(container);
  const media = gsap.matchMedia();

  media.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 769px) and (pointer: fine)",
      reduced: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { desktop, reduced } = context.conditions!;

      // Respeita a preferência por movimentos reduzidos.
      if (reduced) return;

      const portrait = select(".hero-portrait-motion");
      const environment = select(".hero-environment");
      const ambient = select(".hero-ambient");
      const bloom = select(".hero-bloom");

      const title = select(".hero-title");
      const role = select(".hero-role");
      const action = select(".hero-action");
      const footer = select(".hero-footer");

      const header = document.querySelector(".header");

      // Estado inicial: escuridão absoluta.
      gsap.set(portrait, {
        opacity: 0,
        filter: "brightness(0.15) saturate(0.5)",
      });

      gsap.set([ambient, bloom], {
        opacity: 0,
      });

      // Prepara a revelação progressiva da assinatura.
      gsap.set(title, {
        opacity: 0,
        y: 10,
        clipPath: "inset(0% 0% 100% 0%)",
      });

      gsap.set(role, {
        opacity: 0,
        y: 6,
      });

      gsap.set([action, footer], {
        opacity: 0,
        y: 8,
      });

      if (header) {
        gsap.set(header, {
          opacity: 0,
          y: -8,
        });
      }

      // Abertura cinematográfica sem aproximação de câmera.
      const intro = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      intro

        // A fotografia emerge naturalmente das sombras.
        .to(
          portrait,
          {
            opacity: 1,
            duration: 1.1,
            ease: "sine.inOut",
          },
          0.2,
        )

        // Revela gradualmente os detalhes do rosto.
        .to(
          portrait,
          {
            filter: "brightness(0.75) saturate(0.8)",
            duration: 1.2,
            ease: "sine.inOut",
          },
          0.2,
        )

        // Apresenta o nome através de uma máscara suave.
        .to(
          title,
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
            ease: "power3.inOut",
          },
          0.7,
        )

        // A atmosfera azul ganha presença ao fundo.
        .to(
          ambient,
          {
            opacity: 1,
            duration: 1.3,
            ease: "sine.inOut",
          },
          1.1,
        )

        .to(
          bloom,
          {
            opacity: 1,
            duration: 1.2,
            ease: "sine.inOut",
          },
          1.2,
        )

        // Sincroniza a iluminação final do retrato.
        .to(
          portrait,
          {
            filter: "brightness(1) saturate(1)",
            duration: 1.1,
            ease: "sine.inOut",
          },
          1.3,
        )

        // Apresenta a identificação profissional.
        .to(
          role,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          1.35,
        )

        // Revela a ação principal.
        .to(
          action,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          1.6,
        )

        // Finaliza a composição inferior.
        .to(
          footer,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          1.6,
        );

      // Integra a navegação superior à abertura.
      if (header) {
        intro.to(
          header,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          1.6,
        );
      }

      // Permite acesso imediato pela navegação com teclado.
      function finishIntro() {
        if (intro.progress() < 1) {
          intro.progress(1);
        }
      }

      container.addEventListener("focusin", finishIntro);
      header?.addEventListener("focusin", finishIntro);

      // Movimento ambiental discreto após a abertura.
      const lightX = gsap.quickTo(environment, "x", {
        duration: 2,
        ease: "power3.out",
      });

      const lightY = gsap.quickTo(environment, "y", {
        duration: 2,
        ease: "power3.out",
      });

      function handlePointerMove(event: PointerEvent) {
        if (!desktop || intro.isActive()) return;

        const bounds = container.getBoundingClientRect();

        const x = (event.clientX - bounds.left) / bounds.width - 0.5;

        const y = (event.clientY - bounds.top) / bounds.height - 0.5;

        lightX(x * 24);
        lightY(y * 16);
      }

      function handlePointerLeave() {
        lightX(0);
        lightY(0);
      }

      if (desktop) {
        container.addEventListener("pointermove", handlePointerMove);

        container.addEventListener("pointerleave", handlePointerLeave);
      }

      // Remove os eventos ao desmontar a cena.
      return () => {
        container.removeEventListener("focusin", finishIntro);

        header?.removeEventListener("focusin", finishIntro);

        container.removeEventListener("pointermove", handlePointerMove);

        container.removeEventListener("pointerleave", handlePointerLeave);
      };
    },
  );

  return () => media.revert();
}