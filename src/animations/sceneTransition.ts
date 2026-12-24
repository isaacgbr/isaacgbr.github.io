// Coordena os cliques nos links internos com a rolagem, o histórico do navegador e o ScrollTrigger.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  compactViewportQuery,
  reducedMotionQuery,
} from "../hooks/useMediaQuery";

gsap.registerPlugin(ScrollTrigger);

const mobileViewportQuery =
  "(max-width: 640px), " + "(max-width: 1024px) and (max-height: 500px)";

export function createSceneTransition() {
  const main = document.querySelector("main");
  const overlay = document.querySelector(".scene-transition");

  if (!main || !overlay) return;

  let transitioning = false;
  let timeline: gsap.core.Timeline | null = null;

  function navigate(
    target: HTMLElement,
    hash: string,
    compact: boolean,
    smooth = false,
  ) {
    if (compact) {
      // No layout compacto, o foco acompanha a navegação e o CSS reserva espaço para o cabeçalho fixo.
      target.focus({ preventScroll: true });

      target.scrollIntoView({
        block: "start",
        behavior: smooth ? "smooth" : "instant",
      });
    } else {
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY,
        behavior: "instant",
      });
    }

    ScrollTrigger.update();

    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
  }

  function handleClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (!(event.target instanceof Element)) return;

    const mobile = window.matchMedia(mobileViewportQuery).matches;

    const selector = mobile
      ? ".header-logo, .header-nav a, .hero-button, .contact-back-top"
      : ".header-logo, .header-nav a, .hero-button";

    const link = event.target.closest<HTMLAnchorElement>(selector);

    if (!link) return;

    const hash = link.getAttribute("href");

    if (!hash?.startsWith("#") || hash.length < 2) return;

    const target = document.getElementById(hash.slice(1));

    if (!target) return;

    event.preventDefault();

    const compact = window.matchMedia(compactViewportQuery).matches;

    const reducedMotion = window.matchMedia(reducedMotionQuery).matches;

    // Apenas as telas menores com movimento permitido usam rolagem suave.
    if (compact || reducedMotion) {
      navigate(target, hash, compact, mobile && !reducedMotion);

      return;
    }

    if (transitioning) return;

    transitioning = true;

    timeline = gsap.timeline({
      onComplete: () => {
        transitioning = false;

        gsap.set(main, {
          clearProps: "filter,opacity",
        });

        gsap.set(overlay, {
          opacity: 0,
          visibility: "hidden",
        });
      },
    });

    timeline
      .set(overlay, {
        visibility: "visible",
      })
      .to(
        main,
        {
          filter: "blur(7px)",
          opacity: 0.15,
          duration: 0.22,
          ease: "power2.in",
        },
        0,
      )
      .to(
        overlay,
        {
          opacity: 0.8,
          duration: 0.22,
          ease: "power2.in",
        },
        0,
      )
      .call(() => {
        // Reposiciona a página no ponto de maior opacidade da cobertura.
        navigate(target, hash, false);
      })
      .to(
        main,
        {
          filter: "blur(0px)",
          opacity: 1,
          duration: 0.38,
          ease: "power2.out",
        },
        0.22,
      )
      .to(
        overlay,
        {
          opacity: 0,
          duration: 0.38,
          ease: "power2.out",
        },
        0.22,
      );
  }

  document.addEventListener("click", handleClick);

  return () => {
    document.removeEventListener("click", handleClick);

    timeline?.kill();

    gsap.set(main, {
      clearProps: "filter,opacity",
    });

    gsap.set(overlay, {
      opacity: 0,
      visibility: "hidden",
    });
  };
}