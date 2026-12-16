import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'p', 'div', 'span', 'strong', 'em', 'b', 'i', 'u',
  'ol', 'ul', 'li', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'section',
];

const SAFE_COLOR_REGEX = /^(#[0-9a-fA-F]{3,6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|transparent|inherit|black|white)$/;
const SAFE_SIZE_REGEX = /^\d+(\.\d+)?(px|pt|em|rem|%|mm)$/;
const SAFE_SPACING_REGEX = /^(\d+(\.\d+)?(px|pt|em|rem|%|mm)|auto)(\s+(\d+(\.\d+)?(px|pt|em|rem|%|mm)|auto)){0,3}$/;

/**
 * Sunucu tarafında (API Route / SSR) HTML çıktısını gerçek HTML parser tabanlı
 * beyaz liste (allowlist) ile XSS ve CSS enjeksiyonuna karşı temizler.
 */
export function sanitizeContractHtmlServer(dirtyHtml: string): string {
  if (!dirtyHtml) return '';

  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      '*': ['class', 'style'],
    },
    allowedStyles: {
      '*': {
        color: [SAFE_COLOR_REGEX],
        'background-color': [SAFE_COLOR_REGEX],
        'text-align': [/^(left|right|center|justify)$/],
        'vertical-align': [/^(top|middle|bottom|baseline)$/],
        'font-size': [SAFE_SIZE_REGEX],
        'font-weight': [/^(normal|bold|[1-9]00)$/],
        width: [SAFE_SIZE_REGEX],
        margin: [SAFE_SPACING_REGEX],
        'margin-top': [SAFE_SIZE_REGEX],
        'margin-bottom': [SAFE_SIZE_REGEX],
        padding: [SAFE_SPACING_REGEX],
        border: [/^(none|\d+px\s+(solid|dashed|dotted)\s+(#[0-9a-fA-F]{3,6}|[a-zA-Z]+))$/],
        'page-break-inside': [/^(avoid|auto)$/],
        'break-inside': [/^(avoid|auto)$/],
      },
    },
    allowedSchemes: [],
    disallowedTagsMode: 'discard',
  });
}

/**
 * LLM prompt sınır etiketlerinden (XML delimiter) kaçışı önlemek için
 * kullanıcı girdilerindeki kontrol etiketlerini nötrleştirir.
 */
export function neutralizePromptDelimiters(input: string): string {
  if (!input) return '';
  return input.replace(
    /<\s*\/?\s*(collected_data|collected_parameters|current_contract|revision_request)\b[^>]*>/gi,
    ''
  );
}
