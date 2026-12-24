// Valida os dados de contato, envia a mensagem pelo EmailJS e oferece canais alternativos em caso de falha.
import { useEffect, useRef, useState, type FormEvent } from "react";

import emailjs from "@emailjs/browser";

import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  FileText,
  Handshake,
  LoaderCircle,
  MessageCircle,
} from "lucide-react";

import { FaWhatsapp } from "react-icons/fa6";
import { SiGmail } from "react-icons/si";

import { compactViewportQuery } from "../hooks/useMediaQuery";

// O navegador usa a chave pública do EmailJS. Os nomes dos campos enviados devem corresponder às variáveis do modelo.
const EMAILJS_CONFIG = {
  serviceId: "service_portfolio",
  templateId: "template_1xc54ei",
  publicKey: "NTG3sCF3lmmhDVCzH",
};

const CONTACT_EMAIL = "isaacgbr.dev@gmail.com";
const WHATSAPP_NUMBER = "5586995829526";

const SUCCESS_DURATION = 6000;
const SEND_INTERVAL = 10;
const MIN_FILL_TIME = 2000;

const subjects = [
  {
    value: "Oportunidade profissional",
    icon: BriefcaseBusiness,
  },
  {
    value: "Solicitação de orçamento",
    icon: FileText,
  },
  {
    value: "Parceria profissional",
    icon: Handshake,
  },
  {
    value: "Outros assuntos",
    icon: MessageCircle,
  },
];

type ContactData = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FieldName = keyof ContactData;

type FieldErrors = Partial<Record<FieldName, string>>;

type FormStatus = "idle" | "sending" | "success" | "fallback";

const initialData: ContactData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validate(data: ContactData): FieldErrors {
  const errors: FieldErrors = {};

  if (data.name.trim().length < 2) {
    errors.name = "Informe seu nome.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Informe um e-mail válido.";
  }

  if (!subjects.some((item) => item.value === data.subject)) {
    errors.subject = "Selecione o motivo do contato.";
  }

  if (data.message.trim().length < 10) {
    errors.message = "Escreva pelo menos 10 caracteres.";
  }

  return errors;
}

// Gmail e WhatsApp compartilham o texto da alternativa e codificam os parâmetros de cada link separadamente.
function createMessage(data: ContactData) {
  return [
    "Olá, Isaac! Encontrei seu portfólio.",
    "",
    `Nome: ${data.name.trim()}`,
    `E-mail: ${data.email.trim()}`,
    `Assunto: ${data.subject}`,
    "",
    data.message.trim(),
  ].join("\n");
}

function createWhatsAppLink(data: ContactData) {
  return (
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(createMessage(data))
  );
}

function createGmailLink(data: ContactData) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: CONTACT_EMAIL,
    su: `[Portfólio] ${data.subject}`,
    body: createMessage(data),
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

export default function ContactForm() {
  const [data, setData] = useState<ContactData>(initialData);

  const [errors, setErrors] = useState<FieldErrors>({});

  const [status, setStatus] = useState<FormStatus>("idle");

  const [subjectOpen, setSubjectOpen] = useState(false);

  const [remaining, setRemaining] = useState(0);

  const [connectionError, setConnectionError] = useState(false);

  const [providerLimited, setProviderLimited] = useState(false);

  const [timingError, setTimingError] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  const subjectRef = useRef<HTMLDivElement>(null);

  const subjectTriggerRef = useRef<HTMLButtonElement>(null);

  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const feedbackRef = useRef<HTMLDivElement>(null);

  const honeypotRef = useRef<HTMLInputElement>(null);

  const firstInteractionRef = useRef<number | null>(null);

  // As referências bloqueiam tentativas simultâneas antes de o React atualizar os controles na tela.
  const sendingRef = useRef(false);

  const cooldownRef = useRef(false);

  const isSending = status === "sending";

  const showFeedback = status === "success" || status === "fallback";

  // O formulário é limpo ao fim da confirmação. A barra em contact.css usa a mesma duração.

  useEffect(() => {
    if (status !== "success") return;

    const timeout = window.setTimeout(() => {
      setData(initialData);
      setErrors({});
      setConnectionError(false);
      setTimingError(false);

      firstInteractionRef.current = null;

      if (honeypotRef.current) {
        honeypotRef.current.value = "";
      }

      setStatus("idle");
    }, SUCCESS_DURATION);

    return () => window.clearTimeout(timeout);
  }, [status]);

  // A contagem encerra o bloqueio local de novas tentativas após o envio ou a falha.

  useEffect(() => {
    if (remaining <= 0) return;

    const timeout = window.setTimeout(() => {
      const nextRemaining = remaining - 1;

      if (nextRemaining === 0) {
        cooldownRef.current = false;
      }

      setRemaining(nextRemaining);
    }, 1000);

    return () => window.clearTimeout(timeout);
  }, [remaining]);

  // Foco nos estados de confirmação e alternativas.

  useEffect(() => {
    if (showFeedback) {
      feedbackRef.current?.focus({ preventScroll: true });

      if (window.matchMedia(compactViewportQuery).matches) {
        feedbackRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
  }, [showFeedback]);


  useEffect(() => {
    if (!subjectOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !subjectRef.current?.contains(event.target)
      ) {
        setSubjectOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [subjectOpen]);

  useEffect(() => {
    if (!subjectOpen) return;

    const selectedIndex = subjects.findIndex(
      (subject) => subject.value === data.subject,
    );

    optionRefs.current[Math.max(selectedIndex, 0)]?.focus();
  }, [subjectOpen, data.subject]);

  // A primeira interação fornece a referência de tempo para a verificação de preenchimento rápido.

  function registerInteraction(timeStamp: number) {
    if (firstInteractionRef.current === null) {
      firstInteractionRef.current = timeStamp;
    }
  }

  function updateField(field: FieldName, value: string, timeStamp: number) {
    registerInteraction(timeStamp);

    setData((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setConnectionError(false);
    setTimingError(false);
  }

  function selectSubject(value: string, timeStamp: number) {
    updateField("subject", value, timeStamp);
    setSubjectOpen(false);
    subjectTriggerRef.current?.focus();
  }

  function startCooldown() {
    cooldownRef.current = true;
    setRemaining(SEND_INTERVAL);
  }

  function returnToForm() {
    if (honeypotRef.current) {
      honeypotRef.current.value = "";
    }

    setTimingError(false);
    setStatus("idle");

    window.requestAnimationFrame(() => {
      formRef.current
        ?.querySelector<HTMLInputElement>("#contact-name")
        ?.focus({ preventScroll: !window.matchMedia(compactViewportQuery).matches });
    });
  }

  // A validação própria direciona o foco ao primeiro campo inválido antes de consultar a conexão ou enviar dados.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (sendingRef.current || cooldownRef.current) {
      return;
    }

    // O preenchimento do campo oculto aciona as alternativas de contato sem chamar o EmailJS.

    if (honeypotRef.current?.value.trim()) {
      startCooldown();
      setStatus("fallback");
      return;
    }

    const normalizedData: ContactData = {
      name: data.name.trim(),
      email: data.email.trim(),
      subject: data.subject,
      message: data.message.trim(),
    };

    const validationErrors = validate(normalizedData);

    setErrors(validationErrors);
    setConnectionError(false);
    setTimingError(false);

    const firstError = Object.keys(validationErrors)[0];

    if (firstError) {
      formRef.current
        ?.querySelector<HTMLElement>(`[data-field="${firstError}"]`)
        ?.focus();

      return;
    }

    if (!navigator.onLine) {
      setConnectionError(true);
      return;
    }

    // Após uma resposta 429, a instância mantém as alternativas mesmo quando a contagem local termina.
    if (providerLimited) {
      setStatus("fallback");
      return;
    }

    // O intervalo mínimo é uma heurística local para detectar preenchimentos instantâneos.

    registerInteraction(event.timeStamp);

    const interactionStartedAt = firstInteractionRef.current;

    if (
      interactionStartedAt === null ||
      event.timeStamp - interactionStartedAt < MIN_FILL_TIME
    ) {
      setTimingError(true);
      return;
    }

    sendingRef.current = true;

    setData(normalizedData);
    setSubjectOpen(false);
    setStatus("sending");

    try {
      // O serviço define o provedor de envio e o modelo recebe os quatro campos normalizados.
      await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        normalizedData,
        {
          publicKey: EMAILJS_CONFIG.publicKey,
        },
      );

      startCooldown();
      setStatus("success");
    } catch (error: unknown) {
      if (import.meta.env.DEV) {
        console.error("Falha no envio:", error);
      }

      if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        Number(error.status) === 429
      ) {
        setProviderLimited(true);
      }

      startCooldown();
      setStatus("fallback");
    } finally {
      sendingRef.current = false;
    }
  }

  return (
    <div className="contact-form-panel">
      <div className="contact-form-heading">
        <h3>Envie uma mensagem</h3>

        <p>Conte um pouco sobre o motivo do seu contato.</p>
      </div>

      <div className="contact-form-stage">
        <form
          ref={formRef}
          className={`contact-form ${
            showFeedback ? "contact-form-hidden" : ""
          }`}
          onSubmit={handleSubmit}
          onFocusCapture={(event) => registerInteraction(event.timeStamp)}
          noValidate
          inert={showFeedback}
          aria-busy={isSending}
        >

          <div className="contact-honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Deixe este campo em branco</label>

            <input
              ref={honeypotRef}
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="contact-field-row">
            <div className="contact-field">
              <label htmlFor="contact-name">Nome</label>

              <input
                id="contact-name"
                data-field="name"
                name="name"
                type="text"
                placeholder="Seu nome"
                autoComplete="name"
                maxLength={100}
                value={data.name}
                onChange={(event) =>
                  updateField("name", event.target.value, event.timeStamp)
                }
                disabled={isSending}
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "contact-name-error" : undefined
                }
              />

              {errors.name && (
                <span
                  id="contact-name-error"
                  className="contact-field-error"
                  role="alert"
                >
                  {errors.name}
                </span>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">E-mail</label>

              <input
                id="contact-email"
                data-field="email"
                name="email"
                type="email"
                placeholder="Seu e-mail"
                autoComplete="email"
                maxLength={254}
                value={data.email}
                onChange={(event) =>
                  updateField("email", event.target.value, event.timeStamp)
                }
                disabled={isSending}
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "contact-email-error" : undefined
                }
              />

              {errors.email && (
                <span
                  id="contact-email-error"
                  className="contact-field-error"
                  role="alert"
                >
                  {errors.email}
                </span>
              )}
            </div>
          </div>

          <div className="contact-field">
            <label id="contact-subject-label" htmlFor="contact-subject">
              Assunto
            </label>

            <div
              ref={subjectRef}
              className="contact-select"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setSubjectOpen(false);
                }
              }}
            >
              <button
                ref={subjectTriggerRef}
                id="contact-subject"
                data-field="subject"
                type="button"
                className={`contact-select-trigger ${
                  !data.subject ? "is-placeholder" : ""
                }`}
                aria-haspopup="listbox"
                aria-expanded={subjectOpen}
                aria-controls={
                  subjectOpen ? "contact-subject-options" : undefined
                }
                aria-labelledby="contact-subject-label contact-subject-value"
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
                disabled={isSending}
                onClick={() => setSubjectOpen((current) => !current)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    setSubjectOpen(true);
                  }
                }}
              >
                <span id="contact-subject-value">
                  {data.subject || "Selecione o motivo do contato"}
                </span>

                <ChevronDown size={17} strokeWidth={1.5} aria-hidden="true" />
              </button>

              {subjectOpen && (
                <div
                  id="contact-subject-options"
                  className="contact-select-menu"
                  role="listbox"
                  aria-labelledby="contact-subject-label"
                >
                  {subjects.map(({ value, icon: Icon }, index) => (
                    <button
                      key={value}
                      ref={(element) => {
                        optionRefs.current[index] = element;
                      }}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={data.subject === value}
                      className="contact-select-option"
                      onClick={(event) => selectSubject(value, event.timeStamp)}
                      onKeyDown={(event) => {
                        switch (event.key) {
                          case "ArrowDown":
                            event.preventDefault();

                            optionRefs.current[
                              (index + 1) % subjects.length
                            ]?.focus();

                            break;

                          case "ArrowUp":
                            event.preventDefault();

                            optionRefs.current[
                              (index - 1 + subjects.length) % subjects.length
                            ]?.focus();

                            break;

                          case "Home":
                            event.preventDefault();

                            optionRefs.current[0]?.focus();

                            break;

                          case "End":
                            event.preventDefault();

                            optionRefs.current[subjects.length - 1]?.focus();

                            break;

                          case "Escape":
                            event.preventDefault();

                            setSubjectOpen(false);

                            subjectTriggerRef.current?.focus();

                            break;

                          case "Tab":
                            subjectTriggerRef.current?.focus();

                            setSubjectOpen(false);

                            break;
                        }
                      }}
                    >
                      <Icon size={18} strokeWidth={1.5} aria-hidden="true" />

                      <span>{value}</span>

                      {data.subject === value && (
                        <Check size={15} aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {errors.subject && (
              <span
                id="contact-subject-error"
                className="contact-field-error"
                role="alert"
              >
                {errors.subject}
              </span>
            )}
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message">Mensagem</label>

            <textarea
              id="contact-message"
              data-field="message"
              name="message"
              placeholder="Como posso ajudar?"
              minLength={10}
              maxLength={2000}
              value={data.message}
              onChange={(event) =>
                updateField("message", event.target.value, event.timeStamp)
              }
              disabled={isSending}
              required
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? "contact-message-error" : undefined
              }
            />

            {errors.message && (
              <span
                id="contact-message-error"
                className="contact-field-error"
                role="alert"
              >
                {errors.message}
              </span>
            )}
          </div>

          {connectionError && (
            <p className="contact-field-error" role="alert">
              Verifique sua conexão com a internet.
            </p>
          )}

          {timingError && (
            <p className="contact-field-error" role="alert">
              Aguarde um instante e tente enviar novamente.
            </p>
          )}

          <button
            type="submit"
            className="contact-submit"
            disabled={isSending || remaining > 0}
          >
            {isSending ? (
              <>
                <LoaderCircle
                  size={18}
                  className="contact-spinner"
                  aria-hidden="true"
                />
                Enviando mensagem...
              </>
            ) : remaining > 0 ? (
              `Aguarde ${remaining}s`
            ) : (
              <>
                {providerLimited
                  ? "Ver alternativas de contato"
                  : "Enviar mensagem"}

                <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
              </>
            )}
          </button>

          <p className="contact-privacy-note">
            Seus dados serão utilizados para responder ao seu contato.
          </p>
        </form>

        {status === "success" && (
          <div
            ref={feedbackRef}
            className="contact-feedback contact-success"
            role="status"
            tabIndex={-1}
          >
            <div className="contact-feedback-icon">
              <Check size={32} strokeWidth={1.5} />
            </div>

            <h4>Mensagem enviada!</h4>

            <p>
              Obrigado pelo contato.
              <br />
              Retornarei assim que possível.
            </p>

            <div className="contact-return-progress" aria-hidden="true">
              <span />
            </div>

            <small>Retornando ao formulário...</small>
          </div>
        )}

        {status === "fallback" && (
          <div
            ref={feedbackRef}
            className="contact-feedback contact-fallback"
            role="region"
            aria-labelledby="contact-fallback-title"
            tabIndex={-1}
          >
            <div className="contact-feedback-icon">
              <MessageCircle size={30} strokeWidth={1.5} />
            </div>

            <h4 id="contact-fallback-title">Vamos continuar o contato?</h4>

            <p>
              Não foi possível concluir o envio agora. Escolha outro canal para
              continuar com sua mensagem.
            </p>

            <div className="contact-fallback-actions">
              <a
                className="contact-fallback-whatsapp"
                href={createWhatsAppLink(data)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp size={20} />
                Continuar pelo WhatsApp
                <ArrowUpRight size={16} />
              </a>

              <a
                className="contact-fallback-gmail"
                href={createGmailLink(data)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SiGmail size={18} />
                Continuar pelo Gmail
                <ArrowUpRight size={16} />
              </a>
            </div>

            <button
              type="button"
              className="contact-return-button"
              onClick={returnToForm}
            >
              <ArrowLeft size={15} />
              Voltar ao formulário
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
