// Coordena a entrada da apresentação e sua saída conforme o visitante rola a página.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { compactViewportQuery } from "../hooks/useMediaQuery";
import { createAnimatedContent } from "./animatedContent";

gsap.registerPlugin(ScrollTrigger);

export function createHeroAnimations(container: HTMLElement) {
  const select = gsap.utils.selector(container);
  const media = gsap.matchMedia();

  media.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      compact: compactViewportQuery,
      desktop: "(hover: hover) and (pointer: fine)",
      reduced: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { compact, desktop, reduced } = context.conditions!;

      if (reduced) return;

      const portrait = select(".hero-portrait-motion");

      // Até 1024 px, a entrada começa na montagem e dispensa a sequência vinculada à rolagem.
      if (compact) {
        return createAnimatedContent(
          container,
          ".hero-portrait-motion, .hero-title, .hero-role, .hero-action",
          {
            distance: 16,
            duration: 0.9,
            stagger: 0.14,
            blur: 0,
            trigger: "mount",
          },
        );
      }

      const portraitWrapper = select(".hero-portrait");

      const environment = select(".hero-environment");
      const ambient = select(".hero-ambient");
      const bloom = select(".hero-bloom");

      const title = select(".hero-title");
      const role = select(".hero-role");
      const action = select(".hero-action");

      const content = select(".hero-content");

      const header = document.querySelector(".header");

      gsap.set(portrait, {
        opacity: 0,
        filter: "brightness(0.15) saturate(0.5)",
      });

      gsap.set([ambient, bloom], {
        opacity: 0,
      });

      gsap.set(title, {
        opacity: 0,
        y: 10,
        clipPath: "inset(0% 0% 100% 0%)",
      });

      gsap.set(role, {
        opacity: 0,
        y: 6,
      });

      gsap.set(action, {
        opacity: 0,
        y: 8,
      });

      if (header) {
        gsap.set(header, {
          opacity: 0,
          y: -8,
        });
      }

      // Os tempos absolutos sobrepõem a iluminação do retrato, a abertura da máscara do título e a entrada dos controles.
      const intro = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      intro
        .to(
          portrait,
          {
            opacity: 1,
            duration: 1.1,
            ease: "sine.inOut",
          },
          0.2,
        )
        .to(
          portrait,
          {
            filter: "brightness(0.75) saturate(0.8)",
            duration: 1.2,
            ease: "sine.inOut",
          },
          0.2,
        )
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
        .to(
          portrait,
          {
            filter: "brightness(1) saturate(1)",
            duration: 1.1,
            ease: "sine.inOut",
          },
          1.3,
        )
        .to(
          role,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          1.35,
        )
        .to(
          action,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          1.6,
        );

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

      // O foco ou o início da rolagem conclui a abertura para evitar disputas pelas mesmas propriedades.
      function finishIntro() {
        if (intro.progress() < 1) {
          intro.progress(1);
        }
      }

      container.addEventListener("focusin", finishIntro);
      header?.addEventListener("focusin", finishIntro);

      // O ScrollTrigger vincula o progresso da saída à rolagem e suaviza a resposta com scrub.
      const exit = gsap.timeline({
        defaults: {
          ease: "none",
        },

        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom 25%",
          scrub: 0.8,

          onEnter: finishIntro,
        },
      });

      exit
        .to(
          portraitWrapper,
          {
            scale: desktop ? 0.94 : 0.97,
            y: desktop ? -45 : -20,
            opacity: 0,
            duration: 1,
          },
          0,
        )
        .to(
          content,
          {
            y: -45,
            opacity: 0,
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.85,
          },
          0.15,
        )
        .to(
          environment,
          {
            scale: 1.08,
            opacity: 0.35,
            duration: 1,
          },
          0,
        );

      // As funções quickTo reutilizam as animações da luz a cada movimento do ponteiro.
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

        if ((exit.scrollTrigger?.progress ?? 0) > 0) {
          return;
        }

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