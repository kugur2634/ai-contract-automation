import Groq from 'groq-sdk';

let groqInstance: Groq | null = null;
let cachedApiKey: string | null = null;

export const getGroqClient = (): Groq => {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GROQ_API_KEY ortam değişkeni bulunamadı. Lütfen .env.local dosyasına geçerli Groq API anahtarınızı (gsk_...) ekleyin.'
    );
  }

  if (!groqInstance || cachedApiKey !== apiKey) {
    groqInstance = new Groq({ apiKey });
    cachedApiKey = apiKey;
  }

  return groqInstance;
};

// Kullanıcının Groq hesabında aktif olan en güçlü model
export const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
