import { ContractTemplate } from '../types/contract';
import { escapeHtml } from '../lib/sanitize';

export const CONTRACT_TEMPLATES: ContractTemplate[] = [
  {
    id: 'nda',
    title: 'Karşılıklı Gizlilik Sözleşmesi (NDA)',
    shortTitle: 'Gizlilik Sözleşmesi',
    description: 'Şirketler arası ticari sırların, teknik ve finansal verilerin korunması amacıyla düzenlenen resmi bağlayıcı sözleşme.',
    badge: 'Gizlilik & KVKK',
    required_fields: [
      { key: 'party_a_name', label: '1. Taraf Şirket Unvanı', placeholder: 'Örn: ABC Teknoloji A.Ş.' },
      { key: 'party_a_address', label: '1. Taraf Tebligat Adresi ve Vergi No/MERSİS', placeholder: 'Örn: Maslak Mah. No:1 Sarıyer/İstanbul - VD: Maslak 1234567890' },
      { key: 'party_b_name', label: '2. Taraf Şirket Unvanı', placeholder: 'Örn: XYZ Danışmanlık Ltd. Şti.' },
      { key: 'party_b_address', label: '2. Taraf Tebligat Adresi ve Vergi No/MERSİS', placeholder: 'Örn: Barbaros Bulv. No:5 Beşiktaş/İstanbul - VD: Beşiktaş 9876543210' },
      { key: 'confidentiality_scope', label: 'Gizli Bilginin Kapsamı ve Proje Konusu', placeholder: 'Örn: B2B Yazılım Geliştirme ve Entegrasyon Projesi kapsamındaki tüm kod, algoritma ve ticari veriler' },
      { key: 'contract_duration', label: 'Gizlilik Süresi (Yıl/Ay)', placeholder: 'Örn: Sözleşmenin sona ermesinden itibaren 3 (üç) yıl' },
      { key: 'penalty_clause', label: 'İhlal Durumu Cezai Şartı', placeholder: 'Örn: 250.000 TL veya 10.000 USD' },
      { key: 'jurisdiction', label: 'Yetkili Mahkeme ve İcra Daireleri', placeholder: 'Örn: İstanbul (Çağlayan) Mahkemeleri ve İcra Daireleri' }
    ],
    generateDraftText: (data) => {
      const getVal = (k: string, label: string) =>
        data[k] ? escapeHtml(data[k]) : `[Henüz Belirtilmedi: ${label}]`;
      return `
        <div class="draft-document">
          <div class="text-center font-bold text-xl mb-6 tracking-wide border-b pb-4">
            KARŞILIKLI GİZLİLİK VE TİCARİ SIRLARIN KORUNMASI SÖZLEŞMESİ
          </div>

          <div class="mb-4 text-sm text-gray-500 italic text-center">
            (Bu metin toplanan verilerle oluşturulan canlı taslaktır. Tüm bilgiler tamamlandığında Hukuk Ajanı tarafından resmi sözleşme maddelerine dönüştürülecektir.)
          </div>

          <h3 class="font-bold text-base mt-4 mb-2">1. TARAFLAR</h3>
          <p class="mb-2"><strong>A. BİLGİYİ AÇIKLAYAN / 1. TARAF:</strong> <span class="${data['party_a_name'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('party_a_name', '1. Taraf Şirket Unvanı')}</span></p>
          <p class="mb-4"><strong>Adres ve Vergi/MERSİS:</strong> <span class="${data['party_a_address'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('party_a_address', 'Adres / Vergi No')}</span></p>

          <p class="mb-2"><strong>B. BİLGİYİ ALAN / 2. TARAF:</strong> <span class="${data['party_b_name'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('party_b_name', '2. Taraf Şirket Unvanı')}</span></p>
          <p class="mb-4"><strong>Adres ve Vergi/MERSİS:</strong> <span class="${data['party_b_address'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('party_b_address', 'Adres / Vergi No')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">2. GİZLİ BİLGİNİN KAPSAMI VE PROJE KONUSU</h3>
          <p class="mb-4 leading-relaxed"><span class="${data['confidentiality_scope'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('confidentiality_scope', 'Gizlilik Kapsamı')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">3. SÜRE VE TAAHHÜTLER</h3>
          <p class="mb-4">Gizlilik yükümlülükleri, işbu sözleşmenin imza tarihinden itibaren başlayacak olup <span class="${data['contract_duration'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('contract_duration', 'Süre')}</span> boyunca yürürlükte kalacaktır.</p>

          <h3 class="font-bold text-base mt-4 mb-2">4. CEZAİ ŞART</h3>
          <p class="mb-4">Gizlilik yükümlülüğünün ihlali halinde ihlal eden taraf, diğer tarafa <span class="${data['penalty_clause'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('penalty_clause', 'Cezai Şart')}</span> tutarında cezai şartı derhal ve defaten ödemeyi kabul ve taahhüt eder.</p>

          <h3 class="font-bold text-base mt-4 mb-2">5. YETKİLİ MAHKEME</h3>
          <p class="mb-6">Uyuşmazlık durumunda yetkili merci: <span class="${data['jurisdiction'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('jurisdiction', 'Yetkili Mahkeme')}</span>.</p>

          <div class="mt-8 pt-6 border-t grid grid-cols-2 gap-8 text-center text-sm">
            <div>
              <p class="font-bold mb-10">1. TARAF</p>
              <p class="text-xs text-gray-500">Kaşe / Yetkili İmza</p>
            </div>
            <div>
              <p class="font-bold mb-10">2. TARAF</p>
              <p class="text-xs text-gray-500">Kaşe / Yetkili İmza</p>
            </div>
          </div>
        </div>
      `;
    }
  },
  {
    id: 'b2b_service',
    title: 'Hizmet Alım ve Danışmanlık Sözleşmesi',
    shortTitle: 'Hizmet Sözleşmesi',
    description: 'Şirketler arası profesyonel hizmet tedariği, danışmanlık, dış kaynak kullanımı ve ödeme şartlarını düzenleyen sözleşme.',
    badge: 'Hizmet & Ticari',
    required_fields: [
      { key: 'provider_name', label: 'Hizmet Veren Şirket Unvanı, Adres ve Vergi No', placeholder: 'Örn: Delta Danışmanlık Ltd. Şti. - Kadıköy/İstanbul - VD: Kadıköy 1122334455' },
      { key: 'client_name', label: 'Hizmet Alan Şirket Unvanı, Adres ve Vergi No', placeholder: 'Örn: Epsilon Holding A.Ş. - Çankaya/Ankara - VD: Çankaya 9988776655' },
      { key: 'service_scope', label: 'Verilecek Hizmetin Kapsamı ve Teslimatlar', placeholder: 'Örn: Kurumsal ERP Sistem Kurulumu, Süreç Analizi ve 3 Aylık Kullanıcı Eğitimi' },
      { key: 'service_fee', label: 'Hizmet Bedeli, KDV ve Ödeme Takvimi', placeholder: 'Örn: Aylık 85.000 TL + KDV, her ayın son iş günü fatura karşılığı ödenecektir' },
      { key: 'contract_term', label: 'Sözleşme Süresi (Başlangıç/Bitiş)', placeholder: 'Örn: 01.01.2025 - 31.12.2025 (1 yıl)' },
      { key: 'termination_notice', label: 'Fesih Bildirim Süresi (Gün)', placeholder: 'Örn: 30 gün önceden yazılı bildirim ile' },
      { key: 'jurisdiction', label: 'Yetkili Mahkeme ve İcra Daireleri', placeholder: 'Örn: İstanbul Anadolu Mahkemeleri' }
    ],
    generateDraftText: (data) => {
      const getVal = (k: string, label: string) =>
        data[k] ? escapeHtml(data[k]) : `[Henüz Belirtilmedi: ${label}]`;
      return `
        <div class="draft-document">
          <div class="text-center font-bold text-xl mb-6 tracking-wide border-b pb-4">
            B2B HİZMET VE DANIŞMANLIK ÇERÇEVE SÖZLEŞMESİ
          </div>

          <div class="mb-4 text-sm text-gray-500 italic text-center">
            (Bu metin toplanan verilerle oluşturulan canlı taslaktır. Tüm bilgiler tamamlandığında Hukuk Ajanı tarafından resmi sözleşme maddelerine dönüştürülecektir.)
          </div>

          <h3 class="font-bold text-base mt-4 mb-2">1. TARAFLAR</h3>
          <p class="mb-2"><strong>HİZMET VEREN:</strong> <span class="${data['provider_name'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('provider_name', 'Hizmet Veren Bilgileri')}</span></p>
          <p class="mb-4"><strong>HİZMET ALAN:</strong> <span class="${data['client_name'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('client_name', 'Hizmet Alan Bilgileri')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">2. HİZMETİN KONUSU VE KAPSAMI</h3>
          <p class="mb-4 leading-relaxed"><span class="${data['service_scope'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('service_scope', 'Hizmet Kapsamı')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">3. ÜCRET VE ÖDEME KOŞULLARI</h3>
          <p class="mb-4"><span class="${data['service_fee'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('service_fee', 'Hizmet Bedeli ve Ödeme Şartları')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">4. SÖZLEŞME SÜRESİ VE FESİH</h3>
          <p class="mb-2">Sözleşme süresi: <span class="${data['contract_term'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('contract_term', 'Sözleşme Süresi')}</span>.</p>
          <p class="mb-4">Fesih şartı: <span class="${data['termination_notice'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('termination_notice', 'Fesih Bildirim Süresi')}</span>.</p>

          <h3 class="font-bold text-base mt-4 mb-2">5. YETKİLİ MAHKEME</h3>
          <p class="mb-6">Yetkili merci: <span class="${data['jurisdiction'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('jurisdiction', 'Yetkili Mahkeme')}</span>.</p>

          <div class="mt-8 pt-6 border-t grid grid-cols-2 gap-8 text-center text-sm">
            <div>
              <p class="font-bold mb-10">HİZMET VEREN</p>
              <p class="text-xs text-gray-500">Kaşe / Yetkili İmza</p>
            </div>
            <div>
              <p class="font-bold mb-10">HİZMET ALAN</p>
              <p class="text-xs text-gray-500">Kaşe / Yetkili İmza</p>
            </div>
          </div>
        </div>
      `;
    }
  },
  {
    id: 'software_saas',
    title: 'Yazılım Geliştirme ve Lisans Sözleşmesi',
    shortTitle: 'Yazılım Sözleşmesi',
    description: 'Özel yazılım geliştirme, kaynak kod fikri mülkiyet hakları (IP devri), SLA bakım ve kabul testlerini içeren teknik sözleşme.',
    badge: 'Yazılım & Fikri Mülkiyet',
    required_fields: [
      { key: 'developer_info', label: 'Yüklenici (Yazılım Şirketi) Unvanı, Adres ve Vergi No', placeholder: 'Örn: Nova Kod Bilişim A.Ş. - ODTÜ Teknokent / Ankara - VD: Veraset 5544332211' },
      { key: 'customer_info', label: 'Müşteri Şirket Unvanı, Adres ve Vergi No', placeholder: 'Örn: Global Lojistik Ltd. Şti. - Şişli/İstanbul - VD: Şişli 6677889900' },
      { key: 'project_specs', label: 'Geliştirilecek Yazılımın Kapsamı ve Gereksinimler', placeholder: 'Örn: Bulut tabanlı Lojistik ve Sevkiyat Yönetim Portali ve Mobil Uygulaması' },
      { key: 'delivery_milestones', label: 'Teslim Tarihleri ve Aşama Kabul Kriterleri', placeholder: 'Örn: Sprint 1 (Prototip): 1 ay, Sprint 2 (Beta): 3 ay, Final Kabul: 4. ay' },
      { key: 'payment_terms', label: 'Toplam Proje Bedeli ve Ödeme Takvimi', placeholder: 'Örn: Toplam 450.000 TL + KDV; %30 avans, %40 beta kabul, %30 canlıya alım' },
      { key: 'ip_rights', label: 'Fikri Mülkiyet ve Kaynak Kod Devir Şartları', placeholder: 'Örn: Son ödeme tamamlandığında tüm kaynak kodlar ve telif hakları müşteriye koşulsuz devredilir' },
      { key: 'sla_maintenance', label: 'Bakım, Garanti ve SLA Süreleri', placeholder: 'Örn: Canlıya geçişten sonra 6 ay ücretsiz garanti, kritik hatalara 4 saat içinde müdahale' },
      { key: 'jurisdiction', label: 'Yetkili Mahkeme ve İcra Daireleri', placeholder: 'Örn: Ankara Mahkemeleri ve İcra Daireleri' }
    ],
    generateDraftText: (data) => {
      const getVal = (k: string, label: string) =>
        data[k] ? escapeHtml(data[k]) : `[Henüz Belirtilmedi: ${label}]`;
      return `
        <div class="draft-document">
          <div class="text-center font-bold text-xl mb-6 tracking-wide border-b pb-4">
            ÖZEL YAZILIM GELİŞTİRME VE FİKRİ MÜLKİYET DEVRİ SÖZLEŞMESİ
          </div>

          <div class="mb-4 text-sm text-gray-500 italic text-center">
            (Bu metin toplanan verilerle oluşturulan canlı taslaktır. Tüm bilgiler tamamlandığında Hukuk Ajanı tarafından resmi sözleşme maddelerine dönüştürülecektir.)
          </div>

          <h3 class="font-bold text-base mt-4 mb-2">1. TARAFLAR</h3>
          <p class="mb-2"><strong>YÜKLENİCİ:</strong> <span class="${data['developer_info'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('developer_info', 'Yüklenici Bilgileri')}</span></p>
          <p class="mb-4"><strong>MÜŞTERİ:</strong> <span class="${data['customer_info'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('customer_info', 'Müşteri Bilgileri')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">2. YAZILIMIN KAPSAMI VE TEKNİK ÖZELLİKLER</h3>
          <p class="mb-4 leading-relaxed"><span class="${data['project_specs'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('project_specs', 'Yazılım Kapsamı')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">3. TESLİMAT VE KABUL KRİTERLERİ</h3>
          <p class="mb-4"><span class="${data['delivery_milestones'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('delivery_milestones', 'Teslimat Aşamaları')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">4. BEDEL VE ÖDEME KOŞULLARI</h3>
          <p class="mb-4"><span class="${data['payment_terms'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('payment_terms', 'Proje Bedeli ve Ödeme Şartları')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">5. FİKRİ MÜLKİYET (IP) VE KAYNAK KOD HAKLARI</h3>
          <p class="mb-4"><span class="${data['ip_rights'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('ip_rights', 'Fikri Mülkiyet Şartları')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">6. BAKIM VE SLA GARANTİSİ</h3>
          <p class="mb-4"><span class="${data['sla_maintenance'] ? 'text-blue-900' : 'text-amber-600 italic'}">${getVal('sla_maintenance', 'SLA ve Bakım')}</span></p>

          <h3 class="font-bold text-base mt-4 mb-2">7. YETKİLİ MAHKEME</h3>
          <p class="mb-6">Yetkili merci: <span class="${data['jurisdiction'] ? 'text-blue-900 font-semibold' : 'text-amber-600 italic'}">${getVal('jurisdiction', 'Yetkili Mahkeme')}</span>.</p>

          <div class="mt-8 pt-6 border-t grid grid-cols-2 gap-8 text-center text-sm">
            <div>
              <p class="font-bold mb-10">YÜKLENİCİ</p>
              <p class="text-xs text-gray-500">Kaşe / Yetkili İmza</p>
            </div>
            <div>
              <p class="font-bold mb-10">MÜŞTERİ</p>
              <p class="text-xs text-gray-500">Kaşe / Yetkili İmza</p>
            </div>
          </div>
        </div>
      `;
    }
  }
];

