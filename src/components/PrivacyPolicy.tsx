// Controla a abertura e a leitura da política de privacidade no diálogo nativo do rodapé.
import { useRef } from "react";
import { X } from "lucide-react";

import "../styles/privacy.css";

export default function PrivacyPolicy() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousOverflow = useRef("");

  // Cada abertura reinicia a leitura no topo e direciona o foco à região rolável.
  function openPolicy() {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    previousOverflow.current = document.body.style.overflow;

    dialog.showModal();

    document.body.style.overflow = "hidden";

    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
      contentRef.current.focus({ preventScroll: true });
    }
  }

  function closePolicy() {
    dialogRef.current?.close();
  }

  // O evento de fechamento cobre também o Escape nativo e restaura a rolagem e o foco.
  function handleClose() {
    document.body.style.overflow = previousOverflow.current;

    triggerRef.current?.focus({
      preventScroll: true,
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="privacy-trigger"
        aria-haspopup="dialog"
        onClick={openPolicy}
      >
        <span className="privacy-label-desktop">Política de Privacidade</span>

        <span className="privacy-label-mobile">Privacidade</span>
      </button>

      <dialog
        ref={dialogRef}
        className="privacy-dialog"
        aria-labelledby="privacy-title"
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closePolicy();
          }
        }}
      >
        <article className="privacy-panel">
          <header className="privacy-header">
            <button
              type="button"
              className="privacy-close"
              aria-label="Fechar política de privacidade"
              onClick={closePolicy}
            >
              <X size={21} strokeWidth={1.5} />
            </button>

            <h2 id="privacy-title">Política de Privacidade</h2>

            <p>Última atualização: 15 de dezembro de 2026</p>
          </header>

          <div
            ref={contentRef}
            className="privacy-content"
            tabIndex={0}
            role="region"
            aria-label="Conteúdo da política de privacidade"
          >
            <p className="privacy-introduction">
              Esta política explica como seus dados pessoais são tratados neste
              portfólio, de acordo com os princípios da Lei Geral de Proteção de
              Dados Pessoais (LGPD — Lei nº 13.709/2018).
            </p>

            <section>
              <h3>01. Responsável pelo tratamento</h3>

              <p>
                Isaac Gabriel, responsável pelo portfólio e pelo tratamento dos
                dados pessoais recebidos por meio do formulário de contato.
              </p>
            </section>

            <section>
              <h3>02. Dados coletados</h3>

              <p>
                Ao utilizar o formulário de contato, você poderá fornecer as
                seguintes informações:
              </p>

              <ul>
                <li>Nome;</li>
                <li>Endereço de e-mail;</li>
                <li>Assunto do contato;</li>
                <li>Conteúdo da mensagem.</li>
              </ul>

              <p>
                Não é necessário criar uma conta ou fornecer dados pessoais pelo
                formulário para navegar pelo portfólio.
              </p>
            </section>

            <section>
              <h3>03. Finalidade e bases legais</h3>

              <p>Os dados fornecidos são utilizados para:</p>

              <ul>
                <li>Responder às solicitações de contato;</li>
                <li>Avaliar oportunidades profissionais;</li>
                <li>Elaborar propostas e orçamentos;</li>
                <li>Conversar sobre possíveis parcerias.</li>
              </ul>

              <p>
                O tratamento poderá fundamentar-se na realização de
                procedimentos preliminares relacionados a contratos, quando
                solicitados pelo titular, ou no legítimo interesse de responder
                e manter comunicações profissionais, respeitando os direitos e
                as expectativas do titular.
              </p>

              <p>
                Os dados recebidos pelo formulário não são destinados à
                comercialização ou ao envio de publicidade não solicitada.
              </p>
            </section>

            <section>
              <h3>04. Serviços de terceiros</h3>

              <p>
                O formulário utiliza o EmailJS para encaminhar as informações
                preenchidas ao endereço de e-mail profissional do responsável,
                mantido no Gmail.
              </p>

              <p>
                Esses provedores podem processar informações técnicas
                necessárias à segurança, ao funcionamento e à entrega das
                mensagens.
              </p>

              <p>
                O processamento poderá envolver servidores localizados fora do
                Brasil.
              </p>

              <p>
                Consulte as políticas dos respectivos serviços para conhecer
                suas práticas de tratamento de dados:
              </p>

              <div className="privacy-external-links">
                <a
                  href="https://www.emailjs.com/legal/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política do EmailJS
                </a>

                <a
                  href="https://policies.google.com/privacy?hl=pt-BR"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Política do Google
                </a>
              </div>
            </section>

            <section>
              <h3>05. Armazenamento e retenção</h3>

              <p>
                O portfólio não possui banco de dados próprio para armazenar as
                mensagens enviadas pelo formulário.
              </p>

              <p>
                As mensagens recebidas são armazenadas na caixa de e-mail
                profissional pelo período necessário ao atendimento da
                solicitação ou à continuidade de uma relação profissional ou
                comercial.
              </p>

              <p>
                Após o encerramento dessa finalidade, os dados deverão ser
                eliminados quando não houver outra justificativa legal para sua
                conservação.
              </p>
            </section>

            <section>
              <h3>06. Cookies e serviços externos</h3>

              <p>
                O portfólio não utiliza cookies próprios para publicidade
                personalizada ou rastreamento comportamental.
              </p>

              <p>
                Ao acessar links para Gmail, WhatsApp, GitHub ou LinkedIn, você
                será direcionado a plataformas externas, sujeitas às suas
                próprias políticas de privacidade.
              </p>
            </section>

            <section>
              <h3>07. Segurança das informações</h3>

              <p>
                O formulário utiliza validação de campos, controle de envios
                simultâneos e mecanismos básicos para reduzir envios
                automatizados e usos indevidos.
              </p>

              <p>
                Evite compartilhar senhas, documentos pessoais, informações
                financeiras ou dados sensíveis pelo formulário.
              </p>
            </section>

            <section>
              <h3>08. Seus direitos</h3>

              <p>
                Nos termos da LGPD, você poderá solicitar, conforme aplicável:
              </p>

              <ul>
                <li>Confirmação da existência de tratamento;</li>
                <li>Acesso aos seus dados pessoais;</li>
                <li>Correção de dados incompletos ou incorretos;</li>

                <li>
                  Anonimização, bloqueio ou eliminação de dados desnecessários
                  ou tratados irregularmente;
                </li>

                <li>Informações sobre o compartilhamento de dados;</li>

                <li>
                  Portabilidade, oposição ao tratamento e demais direitos
                  previstos na legislação.
                </li>
              </ul>

              <p>
                Você também poderá apresentar uma petição à Autoridade Nacional
                de Proteção de Dados (ANPD), nos termos da legislação aplicável.
              </p>
            </section>

            <section>
              <h3>09. Contato sobre privacidade</h3>

              <p>
                Para esclarecer dúvidas ou exercer seus direitos relacionados
                aos dados pessoais, entre em contato pelo e-mail:
              </p>

              <a href="mailto:isaacgbr.dev@gmail.com">isaacgbr.dev@gmail.com</a>
            </section>

            <section>
              <h3>10. Atualizações desta política</h3>

              <p>
                Esta política poderá ser atualizada conforme alterações nas
                funcionalidades, nos serviços utilizados ou nas exigências
                legais aplicáveis.
              </p>

              <p>
                A data da última atualização estará sempre disponível no início
                deste documento.
              </p>
            </section>
          </div>

          <footer className="privacy-footer">
            <button type="button" onClick={closePolicy}>
              Fechar
            </button>
          </footer>
        </article>
      </dialog>
    </>
  );
}