// Compartilha a revelação em sequência na montagem ou na primeira entrada da cena na tela.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedContentOptions {
  distance?: number;
  duration?: number;
  stagger?: number;
  blur?: number;
  delay?: number;
  trigger?: "scroll" | "mount";
}

export function createAnimatedContent(
  container: HTMLElement,
  selector: string,
  {
    distance = 20,
    duration = 0.8,
    stagger = 0.08,
    blur = 0,
    delay = 0,
    trigger = "scroll",
  }: AnimatedContentOptions = {},
) {
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    // Ignora elementos sem caixa de layout, como controles ocultos pela versão responsiva.
    const elements = Array.from(
      container.querySelectorAll<HTMLElement>(selector),
    ).filter((element) => element.getClientRects().length > 0);

    if (!elements.length) return;

    const animation = gsap.fromTo(
      elements,
      {
        opacity: 0,
        y: distance,
        ...(blur > 0 && {
          filter: `blur(${blur}px)`,
        }),
      },
      {
        opacity: 1,
        y: 0,
        ...(blur > 0 && {
          filter: "blur(0px)",
        }),
        duration,
        stagger,
        delay,
        ease: "power3.out",

        paused: trigger === "scroll",

        onComplete: () => {
          // Devolve ao CSS o controle das propriedades temporárias depois da entrada.
          gsap.set(elements, {
            clearProps:
              blur > 0 ? "opacity,transform,filter" : "opacity,transform",
          });
        },
      },
    );

    if (trigger === "scroll") {
      ScrollTrigger.create({
        trigger: container,
        start: "top 85%",
        once: true,
        onEnter: () => animation.play(),
      });
    }

    // O foco pelo teclado antecipa o fim da animação para tornar o controle visível.
    function finishAnimation() {
      animation.progress(1);
    }

    container.addEventListener("focusin", finishAnimation);

    return () => {
      container.removeEventListener("focusin", finishAnimation);
    };
  });

  return () => media.revert();
}