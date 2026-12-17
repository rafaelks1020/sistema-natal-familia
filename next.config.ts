import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Desde 17/12/2026 o site roda em Docker no speedtech-7 (infra/site), fora da Vercel.
  output: 'standalone',
  // Cabeçalhos que antes ficavam no vercel.json.
  async headers() {
    return [
      { source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] },
      { source: '/.well-known/apple-app-site-association', headers: [{ key: 'Content-Type', value: 'application/json' }] },
    ];
  },
  // Caminhos do app nativo que chegam ao site por aviso antigo ou link compartilhado.
  async redirects() {
    return [
      { source: '/festa-:jogo(quiz|bingo|enquete|desafio|foto-oficial)', destination: '/festa/:jogo', permanent: false },
      { source: '/amigo-oculto-ao-vivo', destination: '/amigo-oculto/ao-vivo', permanent: false },
    ];
  },
  // Fotos (app e site) vão direto para o servidor de arquivos na VPS: a Vercel só repassa, sem o limite de 4,5 MB
  // das funções (foto inteira do iPhone falhava como "sem internet"). Lá confere o login, reduz e grava.
  async rewrites() {
    return { beforeFiles: [{ source: '/api/upload', destination: 'https://arquivos.natalemfamilia.com.br/app-upload' }], afterFiles: [], fallback: [] };
  },
  images: {
    // Fotos da família ficam no Vercel Blob; o otimizador entrega no tamanho da tela (AVIF/WebP).
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }, { protocol: 'https', hostname: 'arquivos.natalemfamilia.com.br', pathname: '/f/**' }, { protocol: 'https', hostname: 'natal.169-58-196-17.sslip.io', pathname: '/f/**' }],
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 70, 72, 75, 80, 85, 90],
    deviceSizes: [384, 640, 828, 1080, 1280],
    imageSizes: [96, 160, 256],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
