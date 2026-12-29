import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type MinhaUnidade = { id: string; numero: string; nome: string | null; ativa: boolean };

/**
 * Seletor de unidade para o multifranqueado. Só aparece quando o sócio é
 * dono de mais de uma unidade; trocar recarrega o app já na unidade escolhida.
 */
export function SeletorUnidade({ compacto = false }: { compacto?: boolean }) {
  const [unidades, setUnidades] = useState<MinhaUnidade[]>([]);
  const [trocando, setTrocando] = useState(false);

  useEffect(() => {
    supabase.rpc("minhas_unidades").then(({ data }) => setUnidades((data ?? []) as MinhaUnidade[]));
  }, []);

  if (unidades.length < 2) return null;
  const ativa = unidades.find((u) => u.ativa);

  const trocar = async (id: string) => {
    if (id === ativa?.id || trocando) return;
    setTrocando(true);
    const { error } = await supabase.rpc("trocar_minha_unidade", { p_unidade: id });
    if (error) {
      setTrocando(false);
      return toast.error(error.message);
    }
    window.location.reload();
  };

  const nomeCurto = (u: MinhaUnidade) =>
    `${u.numero} · ${(u.nome ?? "").replace(/^Lavoura\s+/i, "").split(" - ")[0] || "Unidade"}`;

  return (
    <label className={compacto ? "block" : "relative mb-5 block px-1"}>
      {!compacto && (
        <span className="mb-1 block px-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-white/40">
          Unidade
        </span>
      )}
      <select
        value={ativa?.id ?? ""}
        disabled={trocando}
        onChange={(e) => trocar(e.target.value)}
        aria-label="Trocar de unidade"
        className={
          "w-full cursor-pointer rounded-xl border border-white/15 bg-white/10 font-bold text-white outline-none focus:border-white/40 disabled:opacity-60 " +
          (compacto ? "max-w-[190px] px-2.5 py-1.5 text-xs" : "px-3 py-2 text-sm")
        }
      >
        {unidades.map((u) => (
          <option key={u.id} value={u.id} className="text-black">
            {nomeCurto(u)}
          </option>
        ))}
      </select>
    </label>
  );
}
