import { NextResponse } from 'next/server';
import { TV_COOKIE, codigoDaTv, cookieDaTv, tvAberta } from '@/app/lib/tv';

export const dynamic = 'force-dynamic';

// Quem errar muito o código espera: são só 9 mil combinações.
const JANELA_MS = 10 * 60_000;
const MAX_ERROS = 30;
let erros: number[] = [];

const texto = (status: number, frase: string) => new NextResponse(frase, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });

/** /tv/<código>: abre o telão na TV sem login. */
export async function GET(_req: Request, ctx: { params: Promise<{ codigo: string }> }) {
  if (!tvAberta()) return texto(410, 'Este link valia só para a festa.');
  const agora = Date.now();
  erros = erros.filter((t) => agora - t < JANELA_MS);
  if (erros.length >= MAX_ERROS) return texto(429, 'Muitas tentativas. Espere 10 minutos.');
  if ((await ctx.params).codigo !== codigoDaTv()) { erros.push(agora); return texto(404, 'Código errado. Confira os 4 números.'); }
  const { valor, segundos } = cookieDaTv();
  const res = new NextResponse(null, { status: 303, headers: { location: '/telao', 'cache-control': 'no-store' } });
  res.cookies.set(TV_COOKIE, valor, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: segundos });
  return res;
}
