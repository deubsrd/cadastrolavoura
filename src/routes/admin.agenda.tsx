import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AgendaUnificada } from "@/components/jornada/AgendaUnificada";

// Agenda da franqueadora: atividades e eventos do CRM + tarefas e prazos da jornada
export const Route = createFileRoute("/admin/agenda")({
  head: () => ({ meta: [{ title: "Agenda — Lavoura" }] }),
  component: AdminAgenda,
});

function AdminAgenda() {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <div className="lv-rise">
        <p className="lv-kicker">Área da franqueadora</p>
        <h1 className="lv-title text-3xl md:text-4xl">
          <span className="lv-tarja">Agenda</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tudo o que a equipe tem para fazer: atividades do CRM e tarefas e prazos da jornada das unidades.
        </p>
      </div>
      <AgendaUnificada onAbrirUnidade={(id) => navigate({ to: "/admin/jornada", search: { unidade: id } })} />
    </div>
  );
}
