import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function createSceneTransition() {
  const main = document.querySelector("main");
  const overlay = document.querySelector(".scene-transition");

  if (!main || !overlay) return;

  let transitioning = false;
  let timeline: gsap.core.Timeline | null = null;

  function navigate(target: HTMLElement, hash: string) {
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY,
      behavior: "instant",
    });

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

    const link = event.target.closest<HTMLAnchorElement>(
      ".header-logo, .header-nav a, .hero-button",
    );

    if (!link) return;

    const hash = link.getAttribute("href");

    if (!hash?.startsWith("#") || hash.length < 2) return;

    const target = document.getElementById(hash.slice(1));

    if (!target) return;

    event.preventDefault();

    if (transitioning) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      navigate(target, hash);
      return;
    }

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
        navigate(target, hash);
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