import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, Building2, HardHat, Map, MessageCircleQuestion, FileText, Shirt, Megaphone, Bot, Briefcase, CalendarDays } from "lucide-react";
import { Shell, type NavGrupo } from "@/components/layout/Shell";
import { CRM_URL } from "@/lib/links";

// E-mail da conta principal da franqueadora. Outros admins entram pelo papel
// "admin" em user_roles (função sou_admin), então dá para ter mais de um.
const ADMIN_EMAIL = "lavanderialavoura2025@gmail.com";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Franqueadora — Sistema Lavoura" }] }),
  component: AdminLayout,
});

const GRUPOS: NavGrupo[] = [
  {
    titulo: "Expansão",
    itens: [
      { to: "/admin/agenda", label: "Agenda", icon: CalendarDays },
      { to: CRM_URL, label: "Comercial (CRM)", icon: Briefcase, externo: true },
      { to: "/admin/jornada", label: "Jornada", icon: Map },
      { to: "/admin/social", label: "Social Selling", icon: Megaphone },
      { to: "/admin/sdr", label: "SDR WhatsApp", icon: Bot },
    ],
  },
  {
    titulo: "Rede",
    itens: [
      { to: "/admin", label: "Franqueados", icon: Users, exato: true },
      { to: "/admin/unidades", label: "Unidades", icon: Building2 },
      { to: "/admin/obra", label: "Obra", icon: HardHat },
      { to: "/admin/documentos", label: "Documentos", icon: FileText },
    ],
  },
  {
    titulo: "Suporte",
    itens: [
      { to: "/admin/duvidas", label: "Dúvidas", icon: MessageCircleQuestion },
      { to: "/admin/camisas", label: "Camisas", icon: Shirt },
    ],
  },
];

function AdminLayout() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let vivo = true;
    const checar = async (session: Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"]) => {
      if (!session) return navigate({ to: "/" });
      if (session.user.email === ADMIN_EMAIL) return vivo && setReady(true);
      const { data } = await supabase.rpc("sou_admin");
      if (!vivo) return;
      if (data) setReady(true);
      else navigate({ to: "/" });
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      checar(session);
    });
    return () => {
      vivo = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  if (!ready) {
    return (
      <div className="lv-carregando flex min-h-screen items-center justify-center">
        <span className="lv-loader" aria-label="Carregando" />
      </div>
    );
  }

  return (
    <Shell
      grupos={GRUPOS}
      rotulo="Franqueadora"
      onSair={async () => {
        await supabase.auth.signOut();
        navigate({ to: "/" });
      }}
    />
  );
}
