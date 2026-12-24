// Natal em Família: recebe os envios (fotos, vídeos, áudios, instrumentais) e guarda na Storage Box da Hetzner (/mnt/storage).
// Tudo é gravado primeiro no disco da VPS (LOCAL/pendente) e mandado para a Storage Box depois: em 22/12/2026 a conexão com ela
// travou por 3 horas e nenhuma foto entrava. Uma cópia das músicas do karaokê fica sempre em LOCAL/musicas, pelo mesmo motivo.
// A leitura pública é do Caddy (Caddyfile.natal, /f/*): procura em pendente, depois em musicas, depois na Storage Box.
// Assinatura: HMAC-SHA256 com chave = HMAC(SESSION_SECRET, 'natal-arquivos-v1'), a mesma conta de app/lib/arquivos.ts.
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createWriteStream, promises as fs } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PORTA = Number(process.env.PORTA || 4791);
const RAIZ = process.env.RAIZ || '/mnt/storage/natal-em-familia';
const LOCAL = process.env.LOCAL_DIR || '/srv/natal-arquivos';
const TEMP = path.join(LOCAL, 'tmp');            // mesmo disco de PENDENTE: publicar é só renomear
const PENDENTE = path.join(LOCAL, 'pendente');   // publicado aqui, a caminho da Storage Box
const MUSICAS = path.join(LOCAL, 'musicas');     // cópia dos instrumentais
const APAGAR = path.join(LOCAL, 'apagar');       // o que falta apagar na Storage Box (um arquivo por caminho)
const GUARDA_MS = Number(process.env.GUARDA_MS || 60 * 60_000); // quanto tempo a cópia local fica depois de enviada
const PASSO_MS = Number(process.env.PASSO_MS || 5_000);
const ESPACO_MIN = 8 * 1024 ** 3;                // com menos que isso livre, a cópia local sai assim que é enviada
const SEGREDO = process.env.SESSION_SECRET;
if (!SEGREDO) { console.error('SESSION_SECRET ausente'); process.exit(1); }
const CHAVE = createHmac('sha256', SEGREDO).update('natal-arquivos-v1').digest();
const ORIGENS = new Set(['https://natalemfamilia.com.br', 'https://www.natalemfamilia.com.br', 'http://localhost:3000', 'http://localhost:3999']);

const assinar = (texto) => createHmac('sha256', CHAVE).update(texto).digest('base64url');
function confere(texto, s) {
  const a = Buffer.from(assinar(texto));
  const b = Buffer.from(String(s || ''));
  return a.length === b.length && timingSafeEqual(a, b);
}
/** Caminho relativo seguro: letras, números, -, _, ., / ; sem .. nem barra no começo. */
function caminhoSeguro(p) {
  if (typeof p !== 'string' || p.length > 300 || !/^[A-Za-z0-9][A-Za-z0-9._\/-]*$/.test(p) || p.includes('..') || p.includes('//')) return null;
  return p;
}
function cors(req, res) {
  const o = req.headers.origin;
  if (o && ORIGENS.has(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Methods', 'PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
}
function fim(res, codigo, corpo) {
  res.writeHead(codigo, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(corpo));
}

const tem = (arq) => fs.access(arq).then(() => true, () => false);
/** Não espera para sempre por um disco de rede que parou de responder. */
function comPrazo(promessa, ms) {
  let t;
  return Promise.race([promessa, new Promise((_, nao) => { t = setTimeout(() => nao(Object.assign(new Error('prazo'), { code: 'PRAZO' })), ms); })])
    .finally(() => clearTimeout(t));
}
/** Com a Storage Box fora do ar, responde que não existe: os nomes têm hora e sorteio, não se repetem. */
async function jaExiste(p) {
  if (await tem(path.join(PENDENTE, p))) return true;
  return comPrazo(tem(path.join(RAIZ, p)), 3_000).catch(() => false);
}
/** Põe no ar um arquivo que já está inteiro em TEMP. */
async function publicar(temp, p) {
  const local = path.join(PENDENTE, p);
  await fs.mkdir(path.dirname(local), { recursive: true });
  await fs.chmod(temp, 0o644);
  await fs.rename(temp, local);
}

/** Copia e só então publica (rename atômico), conferindo o tamanho. */
async function copiar(de, para, bytes) {
  await fs.mkdir(path.dirname(para), { recursive: true });
  const parcial = `${para}.parcial-${randomBytes(4).toString('hex')}`;
  try {
    await fs.copyFile(de, parcial);
    if ((await fs.stat(parcial)).size !== bytes) throw Object.assign(new Error('cópia incompleta'), { code: 'INCOMPLETA' });
    await fs.rename(parcial, para);
  } catch (e) {
    await fs.rm(parcial, { force: true }).catch(() => {});
    throw e;
  }
}
const tamanho = (arq) => fs.stat(arq).then((s) => s.size, (e) => { if (e.code === 'ENOENT') return -1; throw e; });
async function* arquivosDe(raiz, rel = '') {
  for (const d of await fs.readdir(path.join(raiz, rel), { withFileTypes: true }).catch(() => [])) {
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) yield* arquivosDe(raiz, r);
    else if (d.isFile()) yield r;
  }
}

const enviados = new Map(); // caminho -> hora em que chegou à Storage Box
async function mandar(p, apertado) {
  const local = path.join(PENDENTE, p), destino = path.join(RAIZ, p);
  const bytes = await tamanho(local);
  if (bytes < 0) return;
  if (!enviados.has(p)) {
    if ((await tamanho(destino)) !== bytes) await copiar(local, destino, bytes);
    // Apagado enquanto copiava: não pode ressuscitar na Storage Box.
    if (!(await tem(local))) { await fs.rm(destino, { force: true }); return; }
    enviados.set(p, Date.now());
  }
  if (!apertado && Date.now() - enviados.get(p) < GUARDA_MS) return;
  enviados.delete(p);
  if ((await tamanho(destino)) === bytes) await fs.rm(local, { force: true });
}
async function apagarPendentes() {
  for (const nome of await fs.readdir(APAGAR).catch(() => [])) {
    const p = caminhoSeguro(await fs.readFile(path.join(APAGAR, nome), 'utf8'));
    if (p) await fs.rm(path.join(RAIZ, p), { force: true });
    await fs.rm(path.join(APAGAR, nome), { force: true });
  }
}
async function espelharMusicas() {
  for (const pasta of await fs.readdir(path.join(RAIZ, 'karaoke'), { withFileTypes: true })) {
    if (!pasta.isDirectory()) continue;
    for (const nome of await fs.readdir(path.join(RAIZ, 'karaoke', pasta.name))) {
      if (!/^instrumental[\w-]*\.mp3$/.test(nome)) continue;
      const p = `karaoke/${pasta.name}/${nome}`, de = path.join(RAIZ, p), para = path.join(MUSICAS, p);
      const bytes = await tamanho(de);
      if (bytes > 0 && (await tamanho(para)) !== bytes) await copiar(de, para, bytes);
    }
  }
}
let storageOk = true, espelhoEm = 0;
async function passo() {
  try {
    await fs.access(RAIZ);
    await apagarPendentes();
    const fs_ = await fs.statfs(LOCAL);
    const apertado = fs_.bavail * fs_.bsize < ESPACO_MIN;
    let ruim = null;
    for await (const p of arquivosDe(PENDENTE)) {
      // Um arquivo com problema não segura os outros; a Storage Box fora do ar para a rodada.
      try { await mandar(p, apertado); } catch (e) { ruim = e; await fs.access(RAIZ); }
    }
    if (ruim) throw ruim;
    if (Date.now() - espelhoEm > 30 * 60_000) { await espelharMusicas(); espelhoEm = Date.now(); }
    if (!storageOk) console.log('storage voltou');
    storageOk = true;
  } catch (e) {
    if (storageOk) console.error('storage falhou, os envios ficam guardados aqui', e?.code || e?.message);
    storageOk = false;
  }
  setTimeout(passo, storageOk ? PASSO_MS : PASSO_MS * 4);
}

async function receber(req, res, q) {
  const p = caminhoSeguro(q.get('p'));
  const tipo = q.get('t') || '';
  const max = Number(q.get('max'));
  const exp = Number(q.get('exp'));
  if (!p || !tipo || !Number.isFinite(max) || max <= 0 || !Number.isFinite(exp)) return fim(res, 400, { erro: 'Parâmetros inválidos.' });
  if (!confere(`PUT\n${p}\n${tipo}\n${max}\n${exp}`, q.get('s'))) return fim(res, 403, { erro: 'Assinatura inválida.' });
  if (exp < Date.now() / 1000) return fim(res, 403, { erro: 'Link de envio vencido.' });
  const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (ct !== tipo.split(';')[0].trim().toLowerCase()) return fim(res, 415, { erro: 'Tipo de arquivo diferente do combinado.' });
  const declarado = Number(req.headers['content-length']);
  if (Number.isFinite(declarado) && declarado > max) return fim(res, 413, { erro: 'Arquivo grande demais.' });
  if (await jaExiste(p)) return fim(res, 409, { erro: 'Já existe.' });
  await fs.mkdir(TEMP, { recursive: true });
  const temp = path.join(TEMP, `${Date.now()}-${randomBytes(6).toString('hex')}`);
  let total = 0;
  let estourou = false;
  const out = createWriteStream(temp, { flags: 'wx' });
  await new Promise((resolve, reject) => {
    req.on('data', (c) => {
      total += c.length;
      if (total > max && !estourou) { estourou = true; req.unpipe(out); out.destroy(); req.resume(); resolve(); }
    });
    req.on('error', reject);
    out.on('error', reject);
    out.on('finish', resolve);
    req.pipe(out);
  }).catch(() => { estourou = estourou || 'erro'; });
  if (estourou || total === 0) {
    await fs.rm(temp, { force: true });
    return fim(res, estourou === true ? 413 : 400, { erro: estourou === true ? 'Arquivo grande demais.' : 'Envio vazio ou interrompido.' });
  }
  try {
    await publicar(temp, p);
  } catch (e) {
    await fs.rm(temp, { force: true });
    console.error('falha ao gravar', p, e?.code);
    return fim(res, 500, { erro: 'Não consegui gravar no armazenamento.' });
  }
  return fim(res, 201, { ok: true, caminho: p, bytes: total });
}

async function apagar(req, res, q) {
  const p = caminhoSeguro(q.get('p'));
  const exp = Number(q.get('exp'));
  if (!p || !Number.isFinite(exp)) return fim(res, 400, { erro: 'Parâmetros inválidos.' });
  if (!confere(`DELETE\n${p}\n${exp}`, q.get('s'))) return fim(res, 403, { erro: 'Assinatura inválida.' });
  if (exp < Date.now() / 1000) return fim(res, 403, { erro: 'Link vencido.' });
  await fs.rm(path.join(PENDENTE, p), { force: true });
  await fs.rm(path.join(MUSICAS, p), { force: true });
  enviados.delete(p);
  try {
    await comPrazo(fs.rm(path.join(RAIZ, p), { force: true }), 5_000);
  } catch {
    await fs.writeFile(path.join(APAGAR, createHmac('sha256', 'nome').update(p).digest('hex')), p); // apaga quando a Storage Box voltar
  }
  return fim(res, 200, { ok: true });
}


// Foto do app e do site (POST /api/upload, multipart, campo "file"). A Vercel só repassa (rewrite em next.config.ts),
// então o corpo não passa pelo limite de 4,5 MB das funções. Quem está logado é conferido no próprio site (/api/auth),
// com o mesmo cabeçalho Authorization ou cookie que veio. A foto é reduzida aqui (1600 px, JPEG) e guardada como as outras.
const MAX_FOTO = 40 * 1024 * 1024;
const SITE = 'https://natalemfamilia.com.br';
const BASE_PUBLICA = 'https://arquivos.natalemfamilia.com.br';
const erroApp = (res, codigo, msg) => fim(res, codigo, { error: msg });

async function quemEsta(req) {
  const h = { Accept: 'application/json' };
  if (req.headers.authorization) h.Authorization = req.headers.authorization;
  if (req.headers.cookie) h.Cookie = req.headers.cookie;
  if (!h.Authorization && !h.Cookie) return null;
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    const r = await fetch(`${SITE}/api/auth`, { headers: h, signal: AbortSignal.timeout(8_000) }).catch(() => null);
    const j = r && r.ok ? await r.json().catch(() => null) : null;
    if (j && 'user' in j) return Number.isInteger(j.user?.id) && j.user.id > 0 ? j.user.id : null;
  }
  // O site não respondeu: não dá para dizer que a pessoa está sem login (um 401 aqui desloga o app dela).
  return undefined;
}

function rodar(cmd, args) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { stdio: 'ignore' });
    const t = setTimeout(() => p.kill('SIGKILL'), 60_000);
    p.on('close', (c) => { clearTimeout(t); resolve(c === 0); });
    p.on('error', () => { clearTimeout(t); resolve(false); });
  });
}

async function envioApp(req, res) {
  const ct = String(req.headers['content-type'] || '');
  if (!ct.toLowerCase().startsWith('multipart/form-data')) return erroApp(res, 400, 'Nenhuma foto enviada.');
  const declarado = Number(req.headers['content-length']);
  if (Number.isFinite(declarado) && declarado > MAX_FOTO) return erroApp(res, 413, 'A foto passou de 40 MB.');
  const userId = await quemEsta(req);
  req.usuarioId = userId;
  if (userId === undefined) { req.resume(); return erroApp(res, 503, 'O servidor demorou para responder. Tente de novo.'); }
  if (!userId) { req.resume(); return erroApp(res, 401, 'Entre com seu usuário para continuar.'); }

  const partes = [];
  let total = 0;
  const cabe = await new Promise((resolve) => {
    req.on('data', (c) => { total += c.length; if (total > MAX_FOTO) { resolve(false); req.destroy(); } else partes.push(c); });
    req.on('end', () => resolve(true));
    req.on('error', () => resolve(false));
  });
  if (!cabe) return erroApp(res, 413, 'A foto passou de 40 MB.');

  const form = await new Response(Buffer.concat(partes), { headers: { 'content-type': ct } }).formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string' || !file.size) return erroApp(res, 400, 'Nenhuma foto enviada.');
  const tipo = String(file.type || '').toLowerCase();
  if (tipo && !tipo.startsWith('image/') && tipo !== 'application/octet-stream') return erroApp(res, 400, 'Envie uma foto (JPG, PNG, WEBP ou HEIC).');

  await fs.mkdir(TEMP, { recursive: true });
  const base = path.join(TEMP, `foto-${Date.now()}-${randomBytes(6).toString('hex')}`);
  const entrada = `${base}.orig`, saida = `${base}.jpg`;
  try {
    await fs.writeFile(entrada, Buffer.from(await file.arrayBuffer()));
    const reduziu = await rodar('python3', [path.join(path.dirname(new URL(import.meta.url).pathname), 'reduzir.py'), entrada, saida]);
    let pronto = saida, ext = 'jpg';
    if (!reduziu) {
      // Não deu para ler como imagem: só aceita como está se for um formato que o navegador mostra.
      const extOrig = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[tipo];
      if (!extOrig) return erroApp(res, 400, 'Não consegui abrir essa foto. Tente outra.');
      pronto = entrada; ext = extOrig;
    }
    const caminho = `natal/${userId}/${Date.now()}-${randomBytes(5).toString('hex')}.${ext}`;
    await publicar(pronto, caminho);
    return fim(res, 200, { url: `${BASE_PUBLICA}/f/${caminho}` });
  } catch (e) {
    console.error('envio do app falhou', e?.code || e?.message);
    return erroApp(res, 500, 'Não consegui salvar a foto. Tente de novo.');
  } finally {
    await fs.rm(entrada, { force: true });
    await fs.rm(saida, { force: true });
  }
}

// Uma linha por envio de foto (journalctl -u natal-arquivos): mostra se o pedido chegou, de qual aparelho e como terminou.
// Não escuta 'data' aqui: isso faria o corpo correr antes de envioApp terminar de conferir o login e perder pedaços.
function registrarEnvio(req, res) {
  const inicio = Date.now();
  const linha = (como) => console.log(`app-upload ${como} status=${res.statusCode} ms=${Date.now() - inicio}`
    + ` usuario=${req.usuarioId ?? '-'} declarado=${req.headers['content-length'] ?? '-'} te=${req.headers['transfer-encoding'] ?? '-'}`
    + ` vercel=${req.headers['x-vercel-id'] ?? '-'} ua=${JSON.stringify(String(req.headers['user-agent'] || '').slice(0, 90))}`);
  res.on('finish', () => linha('fim'));
  res.on('close', () => { if (!res.writableFinished) linha('cortado'); });
}

for (const d of [TEMP, PENDENTE, MUSICAS, APAGAR]) await fs.mkdir(d, { recursive: true });
void passo();

createServer((req, res) => {
  cors(req, res);
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/app-upload') registrarEnvio(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (u.pathname === '/saude') return fim(res, 200, { ok: true, storage: storageOk });
  if (req.method === 'POST' && u.pathname === '/app-upload') return envioApp(req, res).catch((e) => { console.error('erro', e?.message); if (!res.headersSent) fim(res, 500, { error: 'Erro interno.' }); });
  const tratar = req.method === 'PUT' && u.pathname === '/envio' ? receber : req.method === 'DELETE' && u.pathname === '/apagar' ? apagar : null;
  if (!tratar) return fim(res, 404, { erro: 'Não encontrado.' });
  tratar(req, res, u.searchParams).catch((e) => { console.error('erro', e?.message); if (!res.headersSent) fim(res, 500, { erro: 'Erro interno.' }); });
}).listen(PORTA, '127.0.0.1', () => console.log(`natal-arquivos em 127.0.0.1:${PORTA}, raiz ${RAIZ}`));
