export const MAX_ITEM_URL_LENGTH = 2000;
export const ITEM_URL_INVALID = 'Não achei um link nesse texto. Cole o endereço do produto (ex.: https://...).';
export const ITEM_URL_TOO_LONG = 'O link ficou grande demais.';

const FINAL_PUNCTUATION = /[.,;:!?)\]]+$/;
const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:[/?#][^\s"'<>]*)?$/i;

function normalizedLink(text: string): string | null {
  const found = text.match(/https?:\/\/[^\s"'<>]+/i)?.[0];
  const candidate = found?.replace(FINAL_PUNCTUATION, '') ?? (DOMAIN.test(text) ? `https://${text}` : null);
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname.includes('.')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function normalizeItemUrl(value: string | null | undefined): string | null {
  const text = value?.trim() ?? '';
  if (!text || text.length > MAX_ITEM_URL_LENGTH) return null;
  const link = normalizedLink(text);
  return link && link.length <= MAX_ITEM_URL_LENGTH ? link : null;
}

export function itemUrlError(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  if (text.length > MAX_ITEM_URL_LENGTH) return ITEM_URL_TOO_LONG;
  const link = normalizedLink(text);
  if (!link) return ITEM_URL_INVALID;
  return link.length > MAX_ITEM_URL_LENGTH ? ITEM_URL_TOO_LONG : null;
}

export function splitWishDescription(text: string): { text: string; href?: string }[] {
  const parts: { text: string; href?: string }[] = [];
  let start = 0;
  for (const match of text.matchAll(/\b(?:https?:\/\/|www\.)[^\s"'<>]+/gi)) {
    const label = match[0].replace(FINAL_PUNCTUATION, '');
    const href = normalizeItemUrl(label);
    if (!href) continue;
    if (match.index > start) parts.push({ text: text.slice(start, match.index) });
    parts.push({ text: label, href });
    start = match.index + label.length;
  }
  if (start < text.length) parts.push({ text: text.slice(start) });
  return parts;
}
