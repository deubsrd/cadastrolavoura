import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Building2, Wallet, LifeBuoy, HardHat, TrendingUp, Megaphone, Shirt } from "lucide-react";
import { Shell, type NavGrupo } from "@/components/layout/Shell";
import { useFranqueado, FranqueadoProvider } from "@/hooks/use-franqueado";
import { useSocioAppState } from "@/hooks/use-socio-app-state";
import { GuidedTour } from "@/components/onboarding/GuidedTour";
import { ONBOARDING_TOUR_STEPS } from "@/lib/onboarding-tour";
import { ChatWidget } from "@/components/support-chat/ChatWidget";
import { SeletorUnidade } from "@/components/unidade/SeletorUnidade";

const NAV_TOUR_TARGET: Record<string, string> = {
  "/app": "nav-unidade",
  "/app/financeiro": "nav-financeiro",
  "/app/central": "nav-central",
  "/app/obra": "nav-obra",
  "/app/progresso": "nav-progresso",
  "/app/marketing": "nav-marketing",
  "/app/camisas": "nav-camisas",
};

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "Sistema Lavoura" }] }),
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"checking" | "ready" | "denied">("checking");

  useEffect(() => {
    const check = async (
      session: Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"],
    ) => {
      if (!session) {
        setStatus("denied");
        navigate({ to: "/" });
        return;
      }
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "franqueado")
        .maybeSingle();

      if (error || !data) {
        setStatus("denied");
        navigate({ to: "/" });
        return;
      }
      setStatus("ready");
    };

    // onAuthStateChange já dispara imediatamente com a sessão atual
    // (evento INITIAL_SESSION) — chamar getSession() de novo aqui disparava
    // a checagem de user_roles duas vezes a cada carregamento de página.
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      check(session);
    });

    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  if (status !== "ready") {
    return (
      <div className="lv-carregando flex min-h-screen items-center justify-center">
        <span className="lv-loader" aria-label="Carregando" />
      </div>
    );
  }

  return (
    <FranqueadoProvider>
      <AppLayoutContent />
    </FranqueadoProvider>
  );
}

function AppLayoutContent() {
  const navigate = useNavigate();

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const { socio } = useFranqueado();
  const { loading: appStateLoading, tourCompleto, markTourCompleto } = useSocioAppState(
    socio?.id ?? null,
  );

  const grupos: NavGrupo[] = [
    {
      itens: [
        { to: "/app", label: "Minha Unidade", icon: Building2, exato: true, tour: NAV_TOUR_TARGET["/app"] },
        { to: "/app/progresso", label: "Jornada", icon: TrendingUp, tour: NAV_TOUR_TARGET["/app/progresso"] },
        { to: "/app/marketing", label: "Marketing", icon: Megaphone, tour: NAV_TOUR_TARGET["/app/marketing"] },
        { to: "/app/financeiro", label: "Financeiro", icon: Wallet, tour: NAV_TOUR_TARGET["/app/financeiro"] },
        { to: "/app/obra", label: "Obra", icon: HardHat, tour: NAV_TOUR_TARGET["/app/obra"] },
        { to: "/app/central", label: "Central de Suporte", icon: LifeBuoy, tour: NAV_TOUR_TARGET["/app/central"] },
        { to: "/app/camisas", label: "Camisas", icon: Shirt, tour: NAV_TOUR_TARGET["/app/camisas"] },
      ],
    },
  ];

  return (
    <>
      <Shell
        grupos={grupos}
        rotulo="Área do franqueado"
        onSair={logout}
        topo={<SeletorUnidade />}
        topoMobile={<SeletorUnidade compacto />}
      />

      {!appStateLoading && socio && !tourCompleto && (
        <GuidedTour steps={ONBOARDING_TOUR_STEPS} onFinish={markTourCompleto} />
      )}

      {socio && <ChatWidget />}
    </>
  );
}
