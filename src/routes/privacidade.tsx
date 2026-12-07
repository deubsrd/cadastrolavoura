import { createFileRoute } from "@tanstack/react-router";
import lavouraLogo from "@/assets/lavoura-logo.png";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [{ title: "Política de Privacidade — Lavoura" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-2xl">
        <img src={lavouraLogo} alt="Lavoura" className="mb-6 h-10 w-auto" />
        <h1 className="text-2xl font-bold tracking-tight text-primary">Política de Privacidade</h1>
        <p className="mt-1 text-sm text-muted-foreground">Última atualização: dezembro de 2026</p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-foreground">
          <section>
            <h2 className="mb-1 text-base font-semibold">Quem somos</h2>
            <p>
              Este sistema é operado pela Lavoura Lavanderia, rede de lavanderias de autosserviço, e é
              usado por franqueados, sócios e candidatos a franqueado para cadastro, acompanhamento e
              gestão das unidades.
            </p>
          </section>
          <section>
            <h2 className="mb-1 text-base font-semibold">Quais dados coletamos</h2>
            <p>
              Dados informados por você no cadastro (nome, e-mail, telefone, documentos e dados da
              unidade) e, ao entrar com o Google, seu nome e endereço de e-mail. Não acessamos seus
              contatos, e-mails, arquivos ou qualquer outro conteúdo da sua conta Google.
            </p>
          </section>
          <section>
            <h2 className="mb-1 text-base font-semibold">Para que usamos</h2>
            <p>
              Para identificar você no sistema, liberar o acesso à sua área, processar o cadastro e a
              contratação da franquia e entrar em contato sobre sua unidade. Não vendemos seus dados.
            </p>
          </section>
          <section>
            <h2 className="mb-1 text-base font-semibold">Com quem compartilhamos</h2>
            <p>
              Apenas com prestadores necessários ao funcionamento do sistema (hospedagem e banco de
              dados), que seguem medidas de segurança adequadas, ou quando exigido por lei.
            </p>
          </section>
          <section>
            <h2 className="mb-1 text-base font-semibold">Seus direitos</h2>
            <p>
              Conforme a Lei Geral de Proteção de Dados (LGPD), você pode solicitar acesso, correção ou
              exclusão dos seus dados a qualquer momento.
            </p>
          </section>
          <section>
            <h2 className="mb-1 text-base font-semibold">Contato</h2>
            <p>
              Dúvidas ou solicitações:{" "}
              <a className="underline" href="mailto:lavanderialavoura2025@gmail.com">
                lavanderialavoura2025@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
