import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";

import { ArrowUp, ArrowUpRight, MapPin, X } from "lucide-react";

import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa6";

import { SiGmail } from "react-icons/si";

import ContactForm from "../components/ContactForm";
import PrivacyPolicy from "../components/PrivacyPolicy";

import { useMediaQuery } from "../hooks/useMediaQuery";

import { createAnimatedContent } from "../animations/animatedContent";

import "../styles/contact.css";
// Agrupa os canais de contato, o formulário e o rodapé com acesso à política de privacidade.

const contactCompactQuery = "(max-width: 1024px)";

// Os atalhos diretos abrem mensagens iniciais independentes dos dados preenchidos no formulário.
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

  const dialogRef = useRef<HTMLDialogElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const previousOverflow = useRef<string | null>(null);

  const compact = useMediaQuery(contactCompactQuery);

  // O valor nulo evita restaurar a rolagem duas vezes quando closeContact também dispara o evento de fechamento.

  function restoreScroll() {
    if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;

      previousOverflow.current = null;
    }
  }

  // Até 1024 px, o formulário abre em um diálogo nativo. Em telas largas, integra a própria cena.

  function openContact() {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();

    previousOverflow.current = document.body.style.overflow;

    document.body.style.overflow = "hidden";
  }

  function closeContact() {
    dialogRef.current?.close();

    restoreScroll();
  }

  // A mudança de layout pode desmontar o diálogo antes do evento de fechamento.

  useEffect(() => {
    return () => {
      if (previousOverflow.current !== null) {
        document.body.style.overflow = previousOverflow.current;

        previousOverflow.current = null;
      }
    };
  }, [compact]);

  // A troca de layout recria a animação para incluir os controles visíveis na nova composição.

  useGSAP(
    () => {
      if (!sceneRef.current) return;

      return createAnimatedContent(
        sceneRef.current,
        ".contact-reveal, .contact-modal-trigger",
        {
          distance: 16,
          duration: 0.7,
          stagger: 0.1,
          blur: 0,
        },
      );
    },
    {
      scope: sceneRef,
      dependencies: [compact],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={sceneRef}
      id="contato"
      tabIndex={-1}
      className="contact-scene"
      aria-labelledby="contact-title"
    >
      <div className="contact-layout">
        <div className="contact-content">
          <h2 id="contact-title" className="contact-reveal">
            Vamos
            <br /> conversar?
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

          {compact && (
            <button
              ref={triggerRef}
              type="button"
              className="contact-modal-trigger"
              aria-haspopup="dialog"
              aria-controls="contact-message-dialog"
              onClick={openContact}
            >
              Enviar mensagem
              <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Formulário responsivo. */}

        {compact ? (
          <dialog
            ref={dialogRef}
            id="contact-message-dialog"
            className="contact-message-dialog"
            aria-label="Envie uma mensagem"
            onClose={() => {
              restoreScroll();

              triggerRef.current?.focus({
                preventScroll: true,
              });
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeContact();
              }
            }}
          >
            <div className="contact-modal-content">
              <button
                type="button"
                className="contact-modal-close"
                aria-label="Fechar formulário"
                onClick={closeContact}
              >
                <X size={20} strokeWidth={1.5} />
              </button>

              <ContactForm />
            </div>
          </dialog>
        ) : (
          <div className="contact-form-container contact-reveal">
            <ContactForm />
          </div>
        )}
      </div>

      {/* Rodapé responsivo. */}

      <footer className="contact-footer">
        <span className="contact-copyright">
          © {new Date().getFullYear()} Isaac Gabriel
        </span>

        {compact ? (
          <>
            <a
              href="#inicio"
              className="contact-back-top"
              aria-label="Voltar ao topo"
            >
              <ArrowUp size={12} strokeWidth={1.5} aria-hidden="true" />
              Voltar ao topo
            </a>

            <PrivacyPolicy />
          </>
        ) : (
          <>
            <PrivacyPolicy />

            <a href="#inicio">
              Voltar ao início
              <ArrowUp size={15} strokeWidth={1.5} />
            </a>
          </>
        )}
      </footer>
    </section>
  );
}