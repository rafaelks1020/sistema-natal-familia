'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/app/ui/client';
import ViradaCena from '../cenas/Virada';
import type { EstadoTelao } from '../tipos';

/** Mesma janela do telão: de 1 minuto antes até 3 minutos depois da meia-noite. */
const ANTES_MS = 60_000;
const DEPOIS_MS = 3 * 60_000;
const RELER_MS = 5 * 60_000;

/**
 * A TV pode estar na página do karaokê à meia-noite. Aqui ela também mostra a contagem e o Feliz Natal.
 * `agora` só anda durante a janela: no resto da noite este gancho não redesenha o karaokê.
 */
export function useViradaNoKaraoke() {
  const [agora, setAgora] = useState<number | null>(null);
  const [meiaNoite, setMeiaNoite] = useState('');
  const [nomes, setNomes] = useState<string[]>([]);
  const [dispensada, setDispensada] = useState(false);
  const diferencaRef = useRef(0);
  const meiaNoiteRef = useRef(NaN);

  useEffect(() => {
    let vivo = true;
    let lidoEm = 0;
    let pediuNomes = false;
    let lendo = false;
    const ler = async (comNomes: boolean) => {
      if (lendo) return;
      lendo = true;
      lidoEm = Date.now();
      try {
        const e = await api<EstadoTelao>(`/api/telao/estado${comNomes ? '?inclui=nomes' : ''}`, { timeoutMs: 8000 });
        if (!vivo) return;
        diferencaRef.current = Date.parse(e.agora) - Date.now();
        meiaNoiteRef.current = Date.parse(e.evento.meiaNoite);
        setMeiaNoite(e.evento.meiaNoite);
        if (comNomes) { pediuNomes = true; setNomes(e.nomesPresentes ?? []); }
      } catch { /* sem internet: tenta de novo na próxima volta */ } finally { lendo = false; }
    };
    void ler(false);
    const t = window.setInterval(() => {
      const hora = Date.now() + diferencaRef.current;
      const falta = meiaNoiteRef.current - hora;
      const dentro = falta <= ANTES_MS && falta > -DEPOIS_MS;
      setAgora(dentro ? hora : null);
      const desdeLeitura = Date.now() - lidoEm;
      if (!pediuNomes && falta < 5 * 60_000 && falta > -DEPOIS_MS && desdeLeitura > 15_000) void ler(true);
      else if (desdeLeitura > (Number.isNaN(meiaNoiteRef.current) ? 15_000 : RELER_MS)) void ler(false);
    }, 500);
    return () => { vivo = false; window.clearInterval(t); };
  }, []);

  const dispensar = useCallback(() => setDispensada(true), []);
  return { ativa: agora !== null && !dispensada, agora: agora ?? 0, meiaNoite, nomes, dispensar };
}

export function ViradaPorCima({ agora, meiaNoite, nomes, onVoltar }: { agora: number; meiaNoite: string; nomes: string[]; onVoltar: () => void }) {
  return <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#171b18' }}>
    <ViradaCena agora={agora} meiaNoite={meiaNoite} nomes={nomes} />
    <button type="button" onClick={onVoltar} style={{ position: 'absolute', right: 24, bottom: 24, minHeight: 48, padding: '0 22px', borderRadius: 999, border: '1px solid rgba(243,235,220,0.3)', background: 'rgba(23,27,24,0.7)', color: '#f3ebdc', fontSize: 16, fontWeight: 700 }}>Voltar ao karaokê</button>
  </div>;
}
