import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { HttpError } from './api';
import { getSessionUser, type SessionUser } from './session';

// Telão na TV sem login (pedido do Rafael na ceia de 24/12/2026). O link /tv/<código> põe um cookie que só o telão aceita:
// mostra a tela e nada mais. Não vale como sessão, não escreve em lugar nenhum e acaba sozinho depois da festa.
export const TV_COOKIE = 'nf_tv';
const TV_ATE = Date.parse('2026-12-26T12:00:00-03:00');

/** Visitante da TV: não é ninguém da família (id 0) e não organiza. */
const TV: SessionUser = { id: 0, name: 'TV', username: 'tv', is_admin: false, avatar_url: null, participant_id: null };

function assinar(texto: string): Buffer {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET ausente ou curto (mínimo 32 caracteres)');
  return createHmac('sha256', s).update(texto).digest();
}

/** Quatro números, fáceis de digitar no controle remoto. */
export function codigoDaTv(): string {
  return String(1000 + (assinar('tv-codigo:2026').readUInt32BE(0) % 9000));
}

const marcaDaTv = () => assinar('tv-cookie:2026').toString('base64url');

export const tvAberta = () => Date.now() < TV_ATE;
export const cookieDaTv = () => ({ valor: marcaDaTv(), segundos: Math.max(0, Math.floor((TV_ATE - Date.now()) / 1000)) });

/** Quem está logado; sem login, a TV liberada pelo link. */
export async function pessoaOuTv(): Promise<SessionUser | null> {
  const me = await getSessionUser();
  if (me) return me;
  if (!tvAberta()) return null;
  const dado = Buffer.from((await cookies()).get(TV_COOKIE)?.value ?? '');
  const certo = Buffer.from(marcaDaTv());
  return dado.length === certo.length && timingSafeEqual(dado, certo) ? TV : null;
}

export async function requirePessoaOuTv(): Promise<SessionUser> {
  const me = await pessoaOuTv();
  if (!me) throw new HttpError(401, 'Entre com seu usuário para continuar.');
  return me;
}
