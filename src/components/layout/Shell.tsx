import { Link, Outlet, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ExternalLink, LogOut, type LucideIcon } from "lucide-react";
import logoBranca from "@/assets/lavoura-logo-branca.svg";
import { cn } from "@/lib/utils";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Link para fora do sistema (abre em nova aba) */
  externo?: boolean;
  tour?: string;
  /** Rota ativa só no caminho exato */
  exato?: boolean;
};

export type NavGrupo = { titulo?: string; itens: NavItem[] };

/** Casca visual do sistema (franqueadora e franqueado), na identidade do site. */
export function Shell({ grupos, rotulo, onSair, rodape, topo, topoMobile }: { grupos: NavGrupo[]; rotulo: string; onSair: () => void; rodape?: ReactNode; /** Conteúdo acima do menu (ex.: seletor de unidade) */ topo?: ReactNode; topoMobile?: ReactNode }) {
  const { pathname } = useLocation();
  const ativo = (it: NavItem) => !it.externo && (it.exato ? pathname === it.to : pathname === it.to || pathname.startsWith(`${it.to}/`));

  const link = (it: NavItem, mobile = false) => {
    const Icon = it.icon;
    const cls = mobile
      ? cn("lv-mnav whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-bold", ativo(it) && "lv-mnav-on")
      : cn("lv-nav flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold", ativo(it) && "lv-nav-on");
    if (it.externo) {
      return (
        <a key={it.to} href={it.to} target="_blank" rel="noreferrer" className={cls}>
          {!mobile && <Icon className="h-4 w-4" />}
          {it.label}
          {!mobile && <ExternalLink className="ml-auto h-3.5 w-3.5 opacity-60" />}
        </a>
      );
    }
    return (
      <Link key={it.to} to={it.to} data-tour={it.tour} className={cls}>
        {!mobile && <Icon className="h-4 w-4" />}
        {it.label}
      </Link>
    );
  };

  return (
    <div className="lv-app flex h-dvh">
      <aside className="lv-side relative hidden w-64 shrink-0 flex-col overflow-y-auto p-4 md:flex">
        <div className="lv-side-bolhas" aria-hidden="true">
          <i style={{ left: "12%", animationDelay: "-2s" }} />
          <i style={{ left: "58%", animationDelay: "-7s", width: 26, height: 26 }} />
          <i style={{ left: "80%", animationDelay: "-11s" }} />
        </div>
        <div className="relative mb-6 px-2 pt-1">
          <img src={logoBranca} alt="Lavoura" className="h-9 w-auto" />
          <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/55">{rotulo}</p>
        </div>
        {topo}
        <nav className="relative flex-1 space-y-5">
          {grupos.map((g, i) => (
            <div key={i} className="space-y-1">
              {g.titulo && <p className="px-3 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-white/40">{g.titulo}</p>}
              {g.itens.map((it) => link(it))}
            </div>
          ))}
        </nav>
        {rodape}
        <button type="button" onClick={onSair} className="lv-nav relative mt-4 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold">
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="lv-mtop flex items-center justify-between px-4 py-3 md:hidden" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
          <img src={logoBranca} alt="Lavoura" className="h-7 w-auto" />
          {topoMobile && <div className="ml-auto mr-2 min-w-0">{topoMobile}</div>}
          <button type="button" onClick={onSair} aria-label="Sair" className="rounded-full p-2 text-white/80">
            <LogOut className="h-4 w-4" />
          </button>
        </header>
        <nav className="lv-mbar flex gap-2 overflow-x-auto px-4 py-2 md:hidden">{grupos.flatMap((g) => g.itens).map((it) => link(it, true))}</nav>
        <main className="lv-main flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8">
          <div key={pathname} className="lv-page mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
