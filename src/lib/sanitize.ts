import DOMPurify from 'dompurify';

/**
 * Kullanıcıdan alınan düz metin değerlerindeki HTML özel karakterlerini
 * güvenli HTML entity karşılıklarına dönüştürür (XSS koruması).
 */
export function escapeHtml(unsafe: unknown): string {
  if (unsafe === null || unsafe === undefined) return '';
  const str = String(unsafe);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'p', 'div', 'span', 'strong', 'em', 'b', 'i', 'u',
  'ol', 'ul', 'li', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'section',
];

const ALLOWED_ATTR = ['class', 'style'];

/**
 * Sözleşme HTML çıktısını tarayıcı ortamında DOMPurify beyaz listesiyle XSS'e karşı temizler.
 * Sunucu tarafı API rotalarında `sanitizeContractHtmlServer` kullanılmalıdır.
 */
export function sanitizeContractHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return '';

  if (typeof window !== 'undefined' && DOMPurify.isSupported) {
    return DOMPurify.sanitize(dirtyHtml, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      ALLOW_DATA_ATTR: false,
      FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'svg', 'math'],
    });
  }

  return escapeHtml(dirtyHtml);
}
