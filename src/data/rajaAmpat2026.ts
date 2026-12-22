import type { Language } from '../types';

export interface LocalizedText {
  id: string;
  en: string;
  de: string;
  ja: string;
}

export interface AttractionItem {
  id: string;
  imageUrl: string;
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  ctaLabel: LocalizedText;
  targetSection: 'trips' | 'diving' | 'homestays';
  featured?: boolean;
}

export type UpdateTabKey = 'fees' | 'ferry' | 'seasons';

export interface TravelUpdateEntry {
  id: string;
  label: LocalizedText;
  value: LocalizedText;
  detail: LocalizedText;
}

export interface UpdateTabContent {
  key: UpdateTabKey;
  label: LocalizedText;
  intro: LocalizedText;
  entries: TravelUpdateEntry[];
}

export const SHOWCASE_COPY = {
  attractionsEyebrow: {
    id: 'Mengapa Raja Ampat',
    en: 'Why Raja Ampat',
    de: 'Warum Raja Ampat',
    ja: 'ラジャアンパットの魅力',
  },
  attractionsTitle: {
    id: 'Daya tarik utama yang tak ada duanya di dunia',
    en: 'Signature wonders at the heart of the Coral Triangle',
    de: 'Einzigartige Naturwunder im Herzen des Korallendreiecks',
    ja: 'サンゴ三角地帯が誇る唯一無二の自然美',
  },
  attractionsSubtitle: {
    id: 'Dari puncak karst hijau zamrud hingga titik selam dengan keanekaragaman ikan terbanyak di bumi — kenali tiga wajah terbaik Raja Ampat.',
    en: 'From emerald karst lagoons to the richest reef biodiversity on Earth — discover three defining sides of Raja Ampat.',
    de: 'Von smaragdgrünen Karstlagunen bis zur weltweit höchsten Artenvielfalt unter Wasser – drei Gesichter Raja Ampats.',
    ja: 'エメラルドグリーンのカルスト群から世界屈指の珊瑚礁まで、ラジャアンパットの3つの魅力をご紹介します。',
  },
  updatesEyebrow: {
    id: 'Panduan Perjalanan 2026',
    en: '2026 Travel Briefing',
    de: 'Reise-Update 2026',
    ja: '2026年 最新観光情報',
  },
  updatesTitle: {
    id: 'Informasi terbaru Raja Ampat 2026',
    en: 'Latest Raja Ampat updates for 2026',
    de: 'Aktuelle Informationen zu Raja Ampat 2026',
    ja: '2026年版 ラジャアンパット最新ルール・アクセス',
  },
  updatesSubtitle: {
    id: 'Ringkasan aturan masuk, estimasi tarif terbaru, jadwal feri Sorong–Waisai, serta waktu terbaik berkunjung agar perjalanan Anda bebas hambatan.',
    en: 'Essential entry registration, updated 2026 fee guidance, Sorong–Waisai ferry timings, and seasonal planning before you fly.',
    de: 'Wichtige Einreiseregistrierung, aktualisierte Gebühren 2026, Fährzeiten Sorong–Waisai und beste Reisezeiten.',
    ja: '入域登録、2026年の改定料金目安、ソロン〜ワイサイ間のフェリー時刻、ベストシーズンをわかりやすくまとめました。',
  },
  updatesNote: {
    id: 'Dirangkum dari pembaruan wisata Raja Ampat 2026 · Jadwal feri dan ketentuan setempat dapat menyesuaikan cuaca; tim kami membantu verifikasi ulang saat konfirmasi booking.',
    en: 'Compiled from 2026 Raja Ampat tourism updates · Ferry timings and local fees may vary with weather; our Waisai team confirms details upon booking.',
    de: 'Stand aus den Reise-Updates 2026 · Fährzeiten und lokale Gebühren können wetterabhängig variieren; unser Team bestätigt alles bei der Buchung.',
    ja: '2026年時点の現地観光情報に基づくご案内です。天候等により時刻・規定が変わる場合があるため、ご予約時に最新状況をご確認いたします。',
  },
  askTeamCta: {
    id: 'Tanya & Rencanakan Trip',
    en: 'Plan With Local Team',
    de: 'Mit lokalem Team planen',
    ja: '現地チームと計画する',
  },
  portalHint: {
    id: 'Portal resmi registrasi:',
    en: 'Official registration portal:',
    de: 'Offizielles Portal:',
    ja: '公式事前登録ポータル:',
  },
  mobileNav: {
    trips: { id: 'Trip', en: 'Trips', de: 'Touren', ja: 'ツアー' },
    homestays: { id: 'Akomodasi', en: 'Stays', de: 'Stays', ja: '宿泊' },
    diving: { id: 'Snorkel/Dive', en: 'Snorkel/Dive', de: 'Schnorchel', ja: '海遊び' },
    updates: { id: 'Info 2026', en: '2026 Info', de: 'Info 2026', ja: '2026情報' },
    book: { id: 'Pesan', en: 'Book', de: 'Buchen', ja: '予約' },
  },
};

export const RAJA_AMPAT_ATTRACTIONS: AttractionItem[] = [
  {
    id: 'karst-lagoons',
    imageUrl: '/src/assets/images/trip_piaynemo_speedboat_1797865959373.jpg',
    kicker: {
      id: 'Piaynemo · Wayag · Misool',
      en: 'Piaynemo · Wayag · Misool',
      de: 'Piaynemo · Wayag · Misool',
      ja: 'ピアイネモ · ワヤグ · ミソール',
    },
    title: {
      id: 'Gugusan karst hijau di atas laguna jernih',
      en: 'Emerald karst islands framed by clear lagoons',
      de: 'Smaragdgrüne Karstinseln in glasklaren Lagunen',
      ja: '透き通るラグーンに浮かぶカルストの絶景',
    },
    description: {
      id: 'Naiki tangga kayu Piaynemo untuk melihat Telaga Bintang dari puncak, atau jelajahi teluk sunyi Misool Selatan dan pasir timbul di utara.',
      en: 'Climb Piaynemo’s wooden ridge for views over Telaga Bintang, or cruise quiet limestone coves across Wayag and South Misool.',
      de: 'Steigen Sie auf die Aussichtsplattform von Piaynemo oder erkunden Sie ruhige Kalksteinbuchten rund um Wayag und Süd-Misool.',
      ja: 'ピアイネモの展望台から見下ろす星型のラグーンや、ワヤグ・南ミソールに広がる静かな石灰岩の入り江をめぐります。',
    },
    ctaLabel: {
      id: 'Lihat Paket Trip',
      en: 'Explore Trip Packages',
      de: 'Touren ansehen',
      ja: 'ツアーを見る',
    },
    targetSection: 'trips',
    featured: true,
  },
  {
    id: 'marine-biodiversity',
    imageUrl: '/src/assets/images/diving_manta_coral_reef_1797865957885.jpg',
    kicker: {
      id: 'Selat Dampier · Cape Kri · Manta Sandy',
      en: 'Dampier Strait · Cape Kri · Manta Sandy',
      de: 'Dampier-Straße · Cape Kri · Manta Sandy',
      ja: 'ダンピア海峡 · ケープクリ · マンタサンディ',
    },
    title: {
      id: '75% spesies karang dunia dalam satu kepulauan',
      en: '75% of the world’s coral species in one archipelago',
      de: '75 % der weltweiten Korallenarten an einem Ort',
      ja: '世界のサンゴ種の約75%が集まる海',
    },
    description: {
      id: 'Nikmati snorkeling dangkal maupun diving bersama pari manta di cleaning station alami serta ratusan spesies ikan karang di Melissa’s Garden.',
      en: 'Enjoy shallow snorkeling or scuba diving with reef mantas at natural cleaning stations and vibrant coral walls around Melissa’s Garden and Cape Kri.',
      de: 'Erleben Sie Schnorcheln und Tauchen mit Rifmantas an natürlichen Putzerstationen und entlang der Korallenwände von Melissa’s Garden.',
      ja: '天然のクリーニングステーションでマンタと出会い、メリッサズガーデンやケープクリでシュノーケリング＆ダイビングを満喫できます。',
    },
    ctaLabel: {
      id: 'Lihat Snorkeling & Diving',
      en: 'View Snorkeling & Diving',
      de: 'Schnorcheln & Tauchen',
      ja: 'シュノーケル＆ダイブを見る',
    },
    targetSection: 'diving',
  },
  {
    id: 'papuan-hospitality',
    imageUrl: '/src/assets/images/homestay_overwater_bungalow_1797865958978.jpg',
    kicker: {
      id: 'Pulau Kri · Arborek · Mansuar',
      en: 'Kri Island · Arborek · Mansuar',
      de: 'Kri-Insel · Arborek · Mansuar',
      ja: 'クリ島 · アルボレク島 · マンスアール島',
    },
    title: {
      id: 'Homestay kayu adat & budaya desa wisata',
      en: 'Overwater timber homestays & Papuan village life',
      de: 'Stelzen-Homestays aus Holz & papuanische Gastfreundschaft',
      ja: '水上木造ホームステイとパプアの島暮らし',
    },
    description: {
      id: 'Bangun langsung di atas terumbu karang dangkal, nikmati sajian ikan segar tiga kali sehari, dan kenali tradisi anyaman noken masyarakat Arborek.',
      en: 'Wake directly above shallow house reefs, enjoy three fresh home-cooked meals daily, and meet local weavers in Arborek village.',
      de: 'Wachen Sie direkt über dem Hausriff auf, genießen Sie drei frische Mahlzeiten täglich und entdecken Sie das Dorfleben auf Arborek.',
      ja: '目の前に珊瑚礁が広がる水上バンガローに泊まり、1日3食の手作り魚料理とアルボレク村の温かい文化を体験できます。',
    },
    ctaLabel: {
      id: 'Lihat Homestay Lokal',
      en: 'Browse Local Homestays',
      de: 'Homestays entdecken',
      ja: 'ホームステイを見る',
    },
    targetSection: 'homestays',
  },
];

export const RAJA_AMPAT_UPDATES_2026: UpdateTabContent[] = [
  {
    key: 'fees',
    label: {
      id: 'Biaya & Izin',
      en: 'Fees & SIPARI',
      de: 'Gebühren',
      ja: '入域料・登録',
    },
    intro: {
      id: 'Sejak pembaruan sistem 2026, wisatawan wajib memahami registrasi digital serta dua komponen biaya resmi saat memasuki kawasan Raja Ampat.',
      en: 'Updated 2026 tourism rules combine online SIPARI registration with two distinct official fees for marine conservation and regency infrastructure.',
      de: 'Die aktualisierten Regeln 2026 kombinieren die digitale SIPARI-Registrierung mit zwei offiziellen Gebühren für Schutzgebiet und Infrastruktur.',
      ja: '2026年の観光規定では、オンラインでのSIPARI事前登録に加え、海洋保護と地域整備の2種類の公式料金が必要となります。',
    },
    entries: [
      {
        id: 'sipari',
        label: {
          id: 'Registrasi Wajib SIPARI',
          en: 'Mandatory SIPARI Registration',
          de: 'SIPARI Pflichtregistrierung',
          ja: 'SIPARI オンライン事前登録',
        },
        value: {
          id: 'sipari-rajaampat.id',
          en: 'sipari-rajaampat.id',
          de: 'sipari-rajaampat.id',
          ja: 'sipari-rajaampat.id',
        },
        detail: {
          id: 'Isi data paspor/KTP, jadwal perjalanan, dan nama homestay sebelum tiba untuk mempercepat verifikasi di pelabuhan.',
          en: 'Complete passport, travel date, and accommodation details before arrival to avoid delays at Sorong or Waisai piers.',
          de: 'Vorab Passdaten, Reisedaten und Unterkunft eintragen, um Wartezeiten am Hafen Sorong oder Waisai zu vermeiden.',
          ja: '港での手続きをスムーズにするため、渡航前にパスポート情報・日程・宿泊先を登録してください。',
        },
      },
      {
        id: 'pin-tag',
        label: {
          id: 'Kartu PIN Konservasi (TLPJL)',
          en: 'Marine Park Permit (PIN Tag)',
          de: 'Meeresschutzgebühr (PIN)',
          ja: '海洋公園保全費（PIN）',
        },
        value: {
          id: 'WNA Rp 1.000.000 · 12 bln',
          en: 'Int’l IDR 1,000,000 · 12 mos',
          de: 'Ausländer IDR 1.000.000 · 12 Mon.',
          ja: '海外客 Rp 1,000,000（12か月有効）',
        },
        detail: {
          id: 'Naik dari tarif lama Rp 700.000 untuk mendukung patroli laut & terumbu karang. WNI mengikuti tarif resmi kategori lokal/harian.',
          en: 'Updated from the legacy IDR 700,000 rate to fund marine patrols and reef restoration. Indonesian citizens follow domestic rates.',
          de: 'Angepasst von früher IDR 700.000 zur Finanzierung von Riffschutz und Kontrollen. Einheimische zahlen reduzierte Sätze.',
          ja: '従来のRp 700,000から改定され、珊瑚礁保護や監視活動に活用されます。インドネシア国民は国内料金が適用されます。',
        },
      },
      {
        id: 'regency-ticket',
        label: {
          id: 'Tiket Masuk Wisata Daerah',
          en: 'Regency Visitor Entry Ticket',
          de: 'Regionale Eintrittskarte',
          ja: '県観光入域チケット',
        },
        value: {
          id: 'WNA Rp 1.000.000 · WNI Rp 300.000',
          en: 'Int’l IDR 1,000,000 · WNI IDR 300,000',
          de: 'Ausl. IDR 1.000.000 · WNI IDR 300.000',
          ja: '海外客 Rp 1,000,000 · 国内 Rp 300,000',
        },
        detail: {
          id: 'Retribusi terpisah untuk pemeliharaan dermaga dan fasilitas umum. Simpan bukti pembayaran fisik & digital bersama paspor.',
          en: 'Separate regional levy supporting piers and public facilities. Keep both physical tags and digital receipts with your passport.',
          de: 'Separate Gebühr für Anleger und Infrastruktur. Bewahren Sie Belege und PIN-Karte stets zusammen mit dem Pass auf.',
          ja: '桟橋や観光設備維持のための別料金です。領収書とPINカードはパスポートと一緒に携帯してください。',
        },
      },
      {
        id: 'community-fee',
        label: {
          id: 'Kontribusi Adat Spot Lokal',
          en: 'Local Village Access Fees',
          de: 'Lokale Dorfgebühren',
          ja: '地域集落の協力金',
        },
        value: {
          id: 'Sesuai titik pandang',
          en: 'Paid per viewpoint/boat',
          de: 'Pro Aussichtspunkt/Boot',
          ja: '展望台・船ごとに現地払い',
        },
        detail: {
          id: 'Beberapa lokasi ikonik seperti Piaynemo dan Wayag memiliki biaya masuk adat kecil yang dikelola langsung oleh warga setempat.',
          en: 'Iconic viewpoints such as Piaynemo and Wayag collect small village fees that directly support local landowners.',
          de: 'Beliebte Orte wie Piaynemo und Wayag erheben geringe lokale Gebühren direkt zugunsten der Dorfgemeinschaft.',
          ja: 'ピアイネモやワヤグなど一部の名所では、地元コミュニティへ直接還元される少額の利用料が発生します。',
        },
      },
    ],
  },
  {
    key: 'ferry',
    label: {
      id: 'Jadwal Feri',
      en: 'Ferry Times',
      de: 'Fähre',
      ja: 'フェリー',
    },
    intro: {
      id: 'Penghubung laut utama dari Sorong menuju ibu kota Raja Ampat (Waisai) dilayani kapal cepat harian dengan durasi sekitar 2 jam.',
      en: 'The primary sea link from Sorong to Waisai runs daily via high-speed ferry in approximately two hours.',
      de: 'Die wichtigste Seeverbindung von Sorong nach Waisai verkehrt täglich mit Schnellfähren in rund zwei Stunden.',
      ja: 'ソロン港とワイサイ港を結ぶ高速フェリーは毎日運航されており、所要時間は約2時間です。',
    },
    entries: [
      {
        id: 'morning-departure',
        label: {
          id: 'Jadwal Pagi (Harian)',
          en: 'Morning Crossing (Daily)',
          de: 'Morgenabfahrt (täglich)',
          ja: '午前の便（毎日）',
        },
        value: {
          id: '09:00 WIT',
          en: '09:00 WIT',
          de: '09:00 Uhr WIT',
          ja: '09:00（現地時間）',
        },
        detail: {
          id: 'Keberangkatan dari kedua arah (Sorong ↔ Waisai). Disarankan tiba di Pelabuhan Rakyat 45–60 menit sebelumnya.',
          en: 'Departs both Sorong and Waisai. Arrive at the passenger port 45–60 minutes early to purchase tickets and board.',
          de: 'Abfahrt in beiden Richtungen (Sorong ↔ Waisai). Bitte 45–60 Minuten vorher am Hafen erscheinen.',
          ja: 'ソロン発・ワイサイ発ともに運航。乗船手続きのため45〜60分前の港到着をおすすめします。',
        },
      },
      {
        id: 'afternoon-departure',
        label: {
          id: 'Jadwal Siang (Harian)',
          en: 'Afternoon Crossing (Daily)',
          de: 'Nachmittagsabfahrt (täglich)',
          ja: '午後の便（毎日）',
        },
        value: {
          id: '14:00 WIT',
          en: '14:00 WIT',
          de: '14:00 Uhr WIT',
          ja: '14:00（現地時間）',
        },
        detail: {
          id: 'Cocok untuk penerbangan pagi yang mendarat di Bandara DEO Sorong sebelum pukul 12:30 WIT.',
          en: 'Convenient for morning flights landing at Sorong DEO Airport before 12:30 WIT.',
          de: 'Ideal für Morgenflüge mit Landung am Flughafen Sorong (DEO) vor 12:30 Uhr.',
          ja: '午前便で12:30までにソロン空港（DEO）へ到着される方に便利です。',
        },
      },
      {
        id: 'ticket-price',
        label: {
          id: 'Kisaran Tarif Tiket 2026',
          en: 'Estimated 2026 Ticket Fare',
          de: 'Geschätzter Fahrpreis 2026',
          ja: '2026年 運賃目安',
        },
        value: {
          id: 'Rp 200.000 – Rp 262.000',
          en: 'IDR 200,000 – 262,000',
          de: 'IDR 200.000 – 262.000',
          ja: 'Rp 200,000 〜 262,000',
        },
        detail: {
          id: 'Ekonomi berkisar Rp 200.000–220.000; VIP ber-AC berkisar Rp 250.000–262.000. Pembelian tiket umumnya langsung di loket pelabuhan.',
          en: 'Economy is roughly IDR 200k–220k; air-conditioned VIP is IDR 250k–262k. Tickets are usually bought directly at harbor counters.',
          de: 'Economy ca. IDR 200.000–220.000; VIP klimatisiert ca. IDR 250.000–262.000. Kauf meist direkt am Hafenschalter.',
          ja: 'エコノミー約Rp 20〜22万、冷房付きVIP約Rp 25〜26.2万。通常は港の窓口で購入します。',
        },
      },
      {
        id: 'airport-transfer',
        label: {
          id: 'Akses Bandara ke Pelabuhan',
          en: 'Airport to Pier Transfer',
          de: 'Transfer Flughafen – Hafen',
          ja: '空港〜港の移動',
        },
        value: {
          id: '± 15–20 menit',
          en: 'Approx. 15–20 mins',
          de: 'Ca. 15–20 Minuten',
          ja: '車で約15〜20分',
        },
        detail: {
          id: 'Tersedia mobil sewa dan penjemputan dari tim kami. Pastikan Anda memesan waktu cadangan jika membawa koper alat selam.',
          en: 'Local cars and team pickups are available. Allow extra buffer time if carrying dive gear or connecting from overnight flights.',
          de: 'Abholservice über unser Team verfügbar. Mit Tauchgepäck etwas Pufferzeit einplanen.',
          ja: '送迎車の手配も可能です。ダイビング機材がある場合は余裕を持った移動をおすすめします。',
        },
      },
    ],
  },
  {
    key: 'seasons',
    label: {
      id: 'Musim & Tips',
      en: 'Seasons & Tips',
      de: 'Reisezeit & Tipps',
      ja: '季節・持ち物',
    },
    intro: {
      id: 'Raja Ampat dapat dikunjungi sepanjang tahun, namun memilih wilayah yang tepat sesuai musim angin membuat pengalaman laut jauh lebih nyaman.',
      en: 'Raja Ampat is a year-round destination; matching your route to the wind season ensures calmer crossings and clearer underwater visibility.',
      de: 'Raja Ampat ist ganzjährig bereisbar – die richtige Route je nach Windrichtung sorgt für ruhige Überfahrten und beste Sicht.',
      ja: '年間を通して訪問できますが、季節風に合わせてエリアを選ぶことで、より穏やかな海と高い透明度を楽しめます。',
    },
    entries: [
      {
        id: 'best-season',
        label: {
          id: 'Okt – Apr (Musim Tenang)',
          en: 'Oct – Apr (Calm Season)',
          de: 'Okt – Apr (Ruhige See)',
          ja: '10月〜4月（ベストシーズン）',
        },
        value: {
          id: 'Puncak Manta & Misool',
          en: 'Peak Mantas & Misool',
          de: 'Manta-Hauptsaison & Misool',
          ja: 'マンタ最盛期・ミソール',
        },
        detail: {
          id: 'Gelombang laut relatif tenang di utara maupun selatan, ideal untuk ekspedisi Misool, Wayag, serta penyelaman bersama pari manta.',
          en: 'Calmest seas across north and south, making it prime season for Misool, Wayag, and manta ray encounters in Dampier Strait.',
          de: 'Ruhigste See im Norden und Süden – ideal für Misool, Wayag und Manta-Begegnungen in der Dampier-Straße.',
          ja: '北部・南部ともに海が穏やかで、ミソールやワヤグ、マンタ観察に最適なシーズンです。',
        },
      },
      {
        id: 'mid-year',
        label: {
          id: 'Mei – Sep (Angin Selatan)',
          en: 'May – Sep (South Trade Winds)',
          de: 'Mai – Sep (Südwindzeit)',
          ja: '5月〜9月（南風の季節）',
        },
        value: {
          id: 'Fokus Area Tengah & Utara',
          en: 'Central & North Routes',
          de: 'Zentral- & Nordrouten',
          ja: '中部・北部ルート推奨',
        },
        detail: {
          id: 'Area Piaynemo, Teluk Kabui, Pulau Kri, dan Arborek tetap nyaman dikunjungi sekaligus lebih sepi wisatawan.',
          en: 'Piaynemo, Kabui Bay, Kri, and Arborek remain rewarding and noticeably quieter outside peak months.',
          de: 'Piaynemo, Kabui Bay, Kri und Arborek bleiben attraktiv und deutlich ruhiger als in der Hauptsaison.',
          ja: 'ピアイネモやカブイ湾、クリ島、アルボレク島は比較的観光客も少なく快適に楽しめます。',
        },
      },
      {
        id: 'cash-pack',
        label: {
          id: 'Uang Tunai & Konektivitas',
          en: 'Cash & Connectivity',
          de: 'Bargeld & Mobilfunk',
          ja: '現金・通信環境',
        },
        value: {
          id: 'Siapkan Rupiah dari Sorong',
          en: 'Bring IDR cash from Sorong',
          de: 'IDR-Bargeld ab Sorong',
          ja: 'ソロンでルピアを準備',
        },
        detail: {
          id: 'ATM dan sinyal internet terbatas di pulau homestay. Siapkan uang tunai secukupnya untuk kontribusi desa dan kerajinan warga.',
          en: 'ATMs and strong data signals are scarce on outer islands. Carry cash for local village fees, snacks, and handmade crafts.',
          de: 'Auf den Inseln gibt es kaum Geldautomaten oder stabiles Internet. Bargeld für Dorfgebühren und Kunsthandwerk mitführen.',
          ja: '離島のホームステイにはATMが少ないため、集落協力金や土産代としてソロンで現金を用意してください。',
        },
      },
      {
        id: 'reef-etiquette',
        label: {
          id: 'Etika Konservasi 2026',
          en: 'Reef-Safe Etiquette',
          de: 'Nachhaltiges Reisen',
          ja: '環境保護マナー',
        },
        value: {
          id: 'Zero Single-Use Plastic',
          en: 'Zero Single-Use Plastic',
          de: 'Kein Einwegplastik',
          ja: '使い捨てプラ削減',
        },
        detail: {
          id: 'Gunakan tabir surya reef-safe, hindari menyentuh karang maupun pari manta, dan bawa botol minum isi ulang selama perjalanan.',
          en: 'Pack reef-safe sunscreen, never touch coral or manta rays, and bring a refillable bottle for daily boat excursions.',
          de: 'Korallenfreundliche Sonnencreme nutzen, weder Riffe noch Mantas berühren und eine Mehrwegflasche mitbringen.',
          ja: 'リーフセーフ日焼け止めを使用し、珊瑚やマンタには触れず、マイボトルをご持参ください。',
        },
      },
    ],
  },
];
