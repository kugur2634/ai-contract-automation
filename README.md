# B2B Yapay Zeka Destekli Sözleşme Otomasyon Sistemi

Şirketler arası (B2B) sözleşme hazırlama süreçlerini otomatikleştiren, **çoklu yapay zeka ajanı (Multi-Agent)** mimarisine sahip modern web uygulaması.

Kullanıcı, seçtiği sözleşme türüne göre gerekli yasal bilgileri doğal dilde sohbet ederek paylaşır; sistem bu parametreleri gerçek zamanlı A4 önizlemeye yansıtır ve tüm bilgiler tamamlandığında Türk Borçlar Kanunu ile Türk Ticaret Kanunu terminolojisine uygun, baskıya hazır resmi sözleşme metnini otomatik olarak üretir.

---

## Özellikler

- **Çoklu Ajan Mimarisi (Multi-Agent Handoff):**
  - **1. Ajan — Mülakat Asistanı (`Interviewer Agent`):** Seçilen şablona göre eksik yasal parametreleri adım adım sorar ve günlük dildeki yanıtları yapılandırılmış JSON alanlarına ayıklar.
  - **2. Ajan — Hukuk Danışmanı (`Legal Drafter Agent`):** Toplanan parametreleri 8 maddelik resmi B2B sözleşme metnine ve iki sütunlu imza/kaşe bloğuna dönüştürür.
- **Hazır B2B Sözleşme Şablonları:**
  - Karşılıklı Gizlilik Sözleşmesi (NDA)
  - Hizmet Alım ve Danışmanlık Sözleşmesi
  - Yazılım Geliştirme ve Lisans Sözleşmesi
- **Canlı A4 Önizleme & Hibrit Düzenleme:**
  - Veri toplanırken sağ panelde anlık güncellenen canlı taslak önizleme
  - Sol alttaki **Toplanan Parametreler** çekmecesinden tek tek manuel alan düzenleme
  - Sözleşme oluşturulduktan sonra belge üzerinde doğrudan düzenleme (`contentEditable`) veya sohbet üzerinden madde revizyonu
- **Yüksek Kaliteli A4 PDF Çıktısı:** `react-to-print` ve özel `@media print` kuralları ile Türkçe karakter sorunu olmadan, koyu temada dahi saf beyaz A4 kağıdı standartlarında PDF çıktısı.
- **Açık / Koyu Tema Desteği:** Sistem tercihini algılayan, FOUC önlemeli pürüzsüz tema geçişi.
- **API Anahtarsız Demo Modu:** `GROQ_API_KEY` tanımlı değilse uygulama çökmeden yerleşik simülasyon modunda çalışır.

---

## Sistem Mimarisi

```text
[ Kullanıcı (Doğal Dil Sohbet / Manuel Parametre Editörü) ]
                          │
                          ▼
        ┌───────────────────────────────────────┐
        │  1. AJAN: /api/agent-interviewer      │
        │  • Zod doğrulama & allowlist kontrolü │
        │  • Parametre ayıklama (JSON Mode)     │
        └─────────────────┬─────────────────────┘
                          │ Handoff (Tüm alanlar tamamlandığında)
                          ▼
        ┌───────────────────────────────────────┐
        │  2. AJAN: /api/agent-drafter          │
        │  • 8 maddelik resmi sözleşme üretimi  │
        │  • Revizyon modu & HTML sanitization  │
        └─────────────────┬─────────────────────┘
                          │
                          ▼
        [ Canlı A4 Belge Önizleme, Düzenleme & PDF ]
```

---

## Teknoloji Yığını

| Katman | Teknoloji |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 18, TypeScript 5 |
| **Stil & UI** | Tailwind CSS 3, Lucide React, Inter (Google Fonts) |
| **State Yönetimi** | Zustand |
| **LLM Entegrasyonu** | Groq SDK (`groq-sdk`) |
| **PDF / Yazdırma** | `react-to-print` + CSS `@media print` |
| **Güvenlik & Doğrulama** | Zod, `sanitize-html` (sunucu), DOMPurify (istemci) |

---

## Kurulum ve Çalıştırma

### Gereksinimler

- **Node.js** `20.x` veya üzeri
- **npm** `10.x` veya üzeri
- *(Opsiyonel)* [Groq Console](https://console.groq.com/keys) üzerinden alınmış ücretsiz veya kurumsal API anahtarı

### Adımlar

1. **Depoyu klonlayın ve proje dizinine geçin:**
   ```bash
   git clone https://github.com/kugur2634/ai-contract-automation.git
   cd ai-contract-automation
   ```

2. **Bağımlılıkları kurun:**
   ```bash
   npm install
   ```

3. **Ortam değişkenlerini yapılandırın:**
   `.env.example` dosyasını `.env.local` olarak kopyalayın ve kendi API anahtarınızı ekleyin:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GROQ_API_KEY=gsk_your_groq_api_key_here
   # Opsiyonel (varsayılan: openai/gpt-oss-120b)
   # GROQ_MODEL=openai/gpt-oss-120b
   ```
   > `GROQ_API_KEY` girilmezse uygulama otomatik olarak **Demo / Simülasyon Modu** ile çalışır.

4. **Geliştirme sunucusunu başlatın:**
   ```bash
   npm run dev
   ```
   Tarayıcınızda `http://localhost:3000` adresini açın.

5. **Üretim (Production) derlemesi:**
   ```bash
   npm run build
   npm run start
   ```

---

## Güvenlik Mimari Özeti

Proje, OWASP Web ve OWASP LLM güvenlik pratikleri gözetilerek yapılandırılmıştır:

- **Gizli Anahtar İzolasyonu:** `GROQ_API_KEY` yalnızca sunucu taraflı API rotalarında okunur; tarayıcıya aktarılmaz. `.env.local` dosyası `.gitignore` ile sürüm kontrolü dışında tutulur.
- **Çift Katmanlı XSS Koruması:** Sunucu tarafında `sanitize-html` beyaz listesi (sınırlı etiket ve CSS kuralları), istemci tarafında DOMPurify temizliği ve düz metin yapıştırma (`onPaste`) koruması uygulanır.
- **Çalışma Zamanı Doğrulama & Allowlist:** API rotaları tüm girdileri `zod` şemalarıyla doğrular, şablon tanımlarını istemciden değil sunucu kaynağından okur ve yalnızca şablondaki izinli anahtarları kabul eder.
- **Prompt Injection Sertleştirmesi:** Kullanıcı verileri sistem prompt'u yerine XML sınır etiketleri (`<collected_data>`, `<collected_parameters>`, `<revision_request>`) içinde izole edilir ve kontrol etiketleri nötrleştirilir.
- **İstek ve Hız Sınırlandırma:** Endpoint bazlı ve genel devre kesici (circuit-breaker) rate limiting, bellek taşması (OOM) korumalı kayıt temizliği, `Content-Type`, gövde boyutu ve aynı-kaynak (`Origin`) doğrulaması bulunur.
- **HTTP Güvenlik Başlıkları:** `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` ve `Strict-Transport-Security` başlıkları `next.config.mjs` üzerinden uygulanır.

> **Canlı Ortam (Production) Notu:** Uygulamayı herkese açık bir sunucuda yayınlayacaksanız, Groq API kotanızı korumak için kimlik doğrulama (Auth) ve Redis/Upstash tabanlı dağıtık bir rate limiter eklemeniz önerilir.
>
> **Hukuki Uyarı:** Yapay zeka tarafından oluşturulan sözleşme metinleri taslak ve destek amaçlıdır; bağlayıcı imza öncesinde yetkili bir hukuk müşaviri tarafından incelenmelidir.

---

## Proje Dizini

```text
├── public/
│   └── deva-logo.svg                   # Kurumsal vektörel logo
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── agent-interviewer/
│   │   │   │   └── route.ts            # 1. Ajan API rotası (veri toplama)
│   │   │   └── agent-drafter/
│   │   │       └── route.ts            # 2. Ajan API rotası (sözleşme üretimi & revizyon)
│   │   ├── globals.css                 # A4 baskı (@media print) ve tema stilleri
│   │   ├── layout.tsx                  # Kök düzen, Inter fontu ve tema başlatıcı
│   │   └── page.tsx                    # Ana giriş ve çalışma alanı yönlendirmesi
│   ├── components/
│   │   ├── TemplateSelector.tsx        # Sözleşme şablonu seçim ekranı
│   │   ├── Workspace.tsx               # Bölünmüş ekran koordinasyonu ve PDF tetikleyici
│   │   ├── HeaderBar.tsx               # İlerleme çubuğu ve üst kontrol çubuğu
│   │   ├── ChatInterface.tsx           # 1. Ajan sohbet ve revizyon paneli
│   │   ├── CollectedDataEditor.tsx     # Toplanan parametrelerin manuel düzenleyicisi
│   │   ├── ContractPreview.tsx         # Canlı A4 önizleme ve güvenli editör
│   │   └── ThemeToggle.tsx             # Açık/koyu tema geçiş butonu
│   ├── data/
│   │   └── contractTemplates.ts        # Sözleşme şablonları ve canlı taslak üreticileri
│   ├── lib/
│   │   ├── groq.ts                     # Singleton Groq SDK istemcisi
│   │   ├── rateLimit.ts                # Hız sınırlandırıcı ve istek doğrulama yardımcıları
│   │   ├── sanitize.ts                 # İstemci DOMPurify ve HTML escape yardımcıları
│   │   ├── sanitizeServer.ts           # Sunucu sanitize-html ve delimiter nötrleştirici
│   │   └── utils.ts                    # Tailwind sınıf birleştirici (cn)
│   ├── store/
│   │   └── useContractStore.ts         # Zustand global durum yönetimi
│   └── types/
│       └── contract.ts                 # TypeScript tip tanımları
├── .env.example                        # Örnek ortam değişkenleri
├── .gitignore                          # Git hariç tutma kuralları
├── next.config.mjs                     # Next.js ve HTTP güvenlik başlıkları
└── package.json                        # Bağımlılıklar ve komutlar
```
