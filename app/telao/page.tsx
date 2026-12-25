import { redirect } from 'next/navigation';
import { pessoaOuTv } from '@/app/lib/tv';
import { getEstado } from '@/app/api/telao/estado/_data';
import { ToastProvider } from '@/app/ui/toast';
import ScreenClient from './_client';
export const dynamic = 'force-dynamic';
export default async function ScreenPage() {
  const me = await pessoaOuTv();
  if (!me) redirect('/entrar');
  const initial = await getEstado(me, new Set(['fotos', 'recados', 'advento', 'ceia', 'linha', 'nomes']));
  return <ToastProvider><ScreenClient initial={initial} /></ToastProvider>;
}
