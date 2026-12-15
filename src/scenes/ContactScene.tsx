import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { ArrowUp, MapPin } from "lucide-react";
import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa6";
import { SiGmail } from "react-icons/si";

import ContactForm from "../components/ContactForm";

import PrivacyPolicy from "../components/PrivacyPolicy";

import "../styles/contact.css";

gsap.registerPlugin(ScrollTrigger);

const gmailParams = new URLSearchParams({
  view: "cm",
  fs: "1",
  to: "isaacgbr.dev@gmail.com",
  su: "Contato pelo portfólio",
  body: `Olá, Isaac!

Encontrei seu portfólio e gostaria de conversar com você.

Motivo do meu contato:


Atenciosamente,`,
});

const whatsappMessage = encodeURIComponent(
  "Olá, Isaac! Encontrei seu portfólio e gostaria de conversar com você.",
);

const contactLinks = [
  {
    name: "Gmail",
    icon: SiGmail,
    url: `https://mail.google.com/mail/?${gmailParams.toString()}`,
  },
  {
    name: "WhatsApp",
    icon: FaWhatsapp,
    url: `https://wa.me/5586995829526?text=${whatsappMessage}`,
  },
  {
    name: "GitHub",
    icon: FaGithub,
    url: "https://github.com/isaacgbr",
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    url: "https://www.linkedin.com/in/isaacgbr/",
  },
];

export default function ContactScene() {
  const sceneRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".contact-reveal", {
          opacity: 0,
          y: 24,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",

          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });
      });

      return () => media.revert();
    },
    { scope: sceneRef },
  );

  return (
    <section
      ref={sceneRef}
      id="contato"
      className="contact-scene"
      aria-labelledby="contact-title"
    >
      <div className="contact-layout">
        <div className="contact-content">
          <h2 id="contact-title" className="contact-reveal">
            Vamos
            <br />
            conversar?
          </h2>

          <p className="contact-description contact-reveal">
            Disponível para oportunidades profissionais e projetos freelance.
          </p>

          <div className="contact-location contact-reveal">
            <MapPin size={16} strokeWidth={1.5} />
            <span>Teresina — PI, Brasil</span>
          </div>

          <nav
            className="contact-socials contact-reveal"
            aria-label="Canais de contato"
          >
            {contactLinks.map(({ name, icon: Icon, url }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon size={23} aria-hidden="true" />
                <span>{name}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="contact-form-container contact-reveal">
          <ContactForm />
        </div>
      </div>

      <footer className="contact-footer">
        <span>© {new Date().getFullYear()} Isaac Gabriel</span>

        <PrivacyPolicy />

        <a href="#inicio">
          Voltar ao início
          <ArrowUp size={15} strokeWidth={1.5} />
        </a>
      </footer>
    </section>
  );
}
