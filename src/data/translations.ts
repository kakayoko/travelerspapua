import type { Language } from '../types';

export const LANGUAGE_LABELS: Record<Language, string> = {
  id: 'ID',
  en: 'EN',
  de: 'DE',
  ja: 'JA',
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  id: 'Bahasa Indonesia',
  en: 'English',
  de: 'Deutsch',
  ja: '日本語',
};

export interface UiCopy {
  nav: {
    trips: string;
    homestays: string;
    diving: string;
    about: string;
    admin: string;
    bookNow: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    promoCta: string;
    stat1Label: string;
    stat1Value: string;
    stat2Label: string;
    stat2Value: string;
    stat3Label: string;
    stat3Value: string;
    stat4Label: string;
    stat4Value: string;
  };
  sections: {
    tripsEyebrow: string;
    tripsTitle: string;
    tripsSubtitle: string;
    homestaysEyebrow: string;
    homestaysTitle: string;
    homestaysSubtitle: string;
    divingEyebrow: string;
    divingTitle: string;
    divingSubtitle: string;
    aboutEyebrow: string;
    aboutTitle: string;
    aboutBody: string;
    aboutPoint1Title: string;
    aboutPoint1Text: string;
    aboutPoint2Title: string;
    aboutPoint2Text: string;
    aboutPoint3Title: string;
    aboutPoint3Text: string;
    bookingBannerTitle: string;
    bookingBannerSubtitle: string;
    bookingBannerCta: string;
  };
  card: {
    perPerson: string;
    perNightGuest: string;
    viewDetails: string;
    bookThis: string;
    maxGuests: string;
    capacity: string;
    mealsIncluded: string;
    gearIncluded: string;
    dives: string;
    maxDepth: string;
    featured: string;
  };
  modal: {
    close: string;
    itinerary: string;
    highlights: string;
    includes: string;
    excludes: string;
    amenities: string;
    diveSpecs: string;
    bookExperience: string;
    dayPrefix: string;
    promoLabel: string;
    validUntil: string;
    discountOff: string;
  };
  booking: {
    title: string;
    subtitle: string;
    categoryLabel: string;
    catTrip: string;
    catHomestay: string;
    catDiving: string;
    packageLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    nationalityLabel: string;
    nationalityPlaceholder: string;
    dateLabel: string;
    guestsLabel: string;
    nightsLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    totalEstimate: string;
    submit: string;
    submitting: string;
    receiptTitle: string;
    receiptSubtitle: string;
    bookingCodeLabel: string;
    statusPending: string;
    doneButton: string;
    errors: {
      name_required: string;
      email_invalid: string;
      phone_invalid: string;
      date_required: string;
      date_past: string;
      guests_invalid: string;
      nights_invalid: string;
      submit_failed: string;
    };
  };
  footer: {
    tagline: string;
    officeTitle: string;
    officeAddress: string;
    contactTitle: string;
    linksTitle: string;
    copyright: string;
    adminPortal: string;
  };
  admin: {
    backToSite: string;
    portalTitle: string;
    loginSubtitle: string;
    setupSubtitle: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    setupButton: string;
    loginButton: string;
    logoutButton: string;
    tabBookings: string;
    tabTrips: string;
    tabHomestays: string;
    tabDiving: string;
    tabPromo: string;
  };
  common: {
    loading: string;
    loadError: string;
    retry: string;
    emptyState: string;
  };
}

export const TRANSLATIONS: Record<Language, UiCopy> = {
  id: {
    nav: {
      trips: 'Paket Trip',
      homestays: 'Akomodasi',
      diving: 'Snorkeling & Diving',
      about: 'Tentang',
      admin: 'Admin',
      bookNow: 'Pesan Sekarang',
    },
    hero: {
      kicker: 'Kepulauan Raja Ampat · Papua Barat Daya',
      title: 'Jelajahi surga bahari paling murni di timur Indonesia',
      subtitle:
        'Atur perjalanan Raja Ampat Anda langsung bersama pemandu lokal — dari homestay kayu di atas terumbu karang, ekspedisi diving Cape Kri, hingga private trip Piaynemo & Misool.',
      primaryCta: 'Pesan Perjalanan',
      promoCta: 'Lihat Promo Trip',
      stat1Label: 'Destinasi Pulau',
      stat1Value: '15+ Spot',
      stat2Label: 'Homestay Lokal',
      stat2Value: 'Terverifikasi',
      stat3Label: 'Operator Diving',
      stat3Value: 'Bersertifikat',
      stat4Label: 'Dukungan Bahasa',
      stat4Value: '4 Bahasa',
    },
    sections: {
      tripsEyebrow: 'Ekspedisi Terkurasi',
      tripsTitle: 'Paket Trip Raja Ampat',
      tripsSubtitle:
        'Pilih durasi dan rute ekspedisi. Klik setiap paket untuk membuka popup detail rencana perjalanan hari demi hari.',
      homestaysEyebrow: 'Homestay · Resort · Penginapan',
      homestaysTitle: 'Akomodasi Pilihan Raja Ampat',
      homestaysSubtitle:
        'Semua pilihan homestay, eco resort, dan penginapan lokal lengkap dengan foto, fasilitas, serta harga transparan per malam.',
      divingEyebrow: 'Snorkeling · Fun Dive · Kursus · Liveaboard',
      divingTitle: 'Snorkeling & Diving Raja Ampat',
      divingSubtitle:
        'Pilihan tur snorkeling karang dangkal, fun dive, sertifikasi pemula, dan dive safari lengkap dengan galeri foto, peralatan, serta harga jelas.',
      aboutEyebrow: 'Tentang travelespapua.com',
      aboutTitle: 'Operator lokal resmi di Sorong dan Waisai',
      aboutBody:
        'Kami berawal dari tim kapten kapal dan divemaster asli Papua yang ingin mempertemukan wisatawan nusantara maupun mancanegara dengan keindahan Raja Ampat secara bertanggung jawab.',
      aboutPoint1Title: 'Transparansi Harga',
      aboutPoint1Text:
        'Estimasi biaya tampil dalam Rupiah dan USD tanpa biaya tersembunyi.',
      aboutPoint2Title: 'Dikelola Masyarakat',
      aboutPoint2Text:
        'Setiap pemesanan homestay langsung mendukung ekonomi keluarga lokal di Pulau Kri, Arborek, dan Mansuar.',
      aboutPoint3Title: 'Konfirmasi Cepat',
      aboutPoint3Text:
        'Semua reservasi online tercatat langsung ke tim operasional kami di Waisai.',
      bookingBannerTitle: 'Siap menjadwalkan keberangkatan ke Raja Ampat?',
      bookingBannerSubtitle:
        'Isi formulir reservasi online dalam dua menit untuk mengunci jadwal speedboat, homestay, dan slot diving Anda.',
      bookingBannerCta: 'Mulai Booking Online',
    },
    card: {
      perPerson: '/ orang',
      perNightGuest: '/ malam / tamu',
      viewDetails: 'Lihat Detail',
      bookThis: 'Pesan',
      maxGuests: 'Maks.',
      capacity: 'Kapasitas',
      mealsIncluded: 'Termasuk 3x makan',
      gearIncluded: 'Termasuk sewa alat',
      dives: 'Kali Selam',
      maxDepth: 'Kedalaman maks.',
      featured: 'Pilihan Utama',
    },
    modal: {
      close: 'Tutup',
      itinerary: 'Rencana Perjalanan',
      highlights: 'Sorotan Utama',
      includes: 'Sudah Termasuk',
      excludes: 'Tidak Termasuk',
      amenities: 'Fasilitas Homestay',
      diveSpecs: 'Spesifikasi Penyelaman',
      bookExperience: 'Pesan Paket Ini',
      dayPrefix: 'Hari',
      promoLabel: 'Penawaran Khusus',
      validUntil: 'Berlaku hingga',
      discountOff: 'Hemat',
    },
    booking: {
      title: 'Formulir Booking Online',
      subtitle: 'Lengkapi data tamu dan jadwal kedatangan Anda di Sorong atau Waisai.',
      categoryLabel: 'Kategori Layanan',
      catTrip: 'Paket Trip',
      catHomestay: 'Akomodasi',
      catDiving: 'Snorkeling & Diving',
      packageLabel: 'Pilih Paket / Akomodasi',
      nameLabel: 'Nama Lengkap',
      namePlaceholder: 'Contoh: Hendra Wijaya',
      emailLabel: 'Alamat Email',
      emailPlaceholder: 'nama@email.com',
      phoneLabel: 'Nomor WhatsApp / Telepon',
      phonePlaceholder: '+62 812 3456 7890',
      nationalityLabel: 'Kewarganegaraan',
      nationalityPlaceholder: 'Indonesia / Germany / Japan',
      dateLabel: 'Tanggal Check-in / Mulai',
      guestsLabel: 'Jumlah Tamu',
      nightsLabel: 'Jumlah Malam',
      notesLabel: 'Catatan Khusus (Opsional)',
      notesPlaceholder: 'Nomor penerbangan, ukuran alat diving, alergi makanan...',
      totalEstimate: 'Estimasi Total',
      submit: 'Kirim Reservasi',
      submitting: 'Menyimpan Reservasi...',
      receiptTitle: 'Reservasi Berhasil Diterima',
      receiptSubtitle:
        'Tim travelespapua.com akan segera menghubungi Anda melalui email atau WhatsApp untuk konfirmasi jadwal.',
      bookingCodeLabel: 'Kode Booking',
      statusPending: 'Menunggu Konfirmasi',
      doneButton: 'Kembali ke Beranda',
      errors: {
        name_required: 'Masukkan nama lengkap minimal 2 karakter.',
        email_invalid: 'Masukkan alamat email yang valid.',
        phone_invalid: 'Masukkan nomor telepon/WhatsApp yang valid (minimal 8 digit).',
        date_required: 'Pilih tanggal keberangkatan atau check-in.',
        date_past: 'Tanggal tidak boleh sebelum hari ini.',
        guests_invalid: 'Jumlah tamu antara 1 hingga 30 orang.',
        nights_invalid: 'Jumlah malam antara 1 hingga 30 malam.',
        submit_failed: 'Gagal mengirim reservasi. Silakan coba kembali.',
      },
    },
    footer: {
      tagline:
        'Biro perjalanan khusus Raja Ampat untuk homestay lokal, paket diving, dan private island hopping.',
      officeTitle: 'Pelabuhan & Kantor',
      officeAddress: 'Jl. Yos Sudarso No. 18, Sorong & Dermaga Waisai, Raja Ampat',
      contactTitle: 'Kontak',
      linksTitle: 'Navigasi',
      copyright: '© 2026 travelespapua.com. Seluruh hak cipta dilindungi.',
      adminPortal: 'Portal Admin',
    },
    admin: {
      backToSite: 'Kembali ke Website',
      portalTitle: 'Panel Admin travelespapua.com',
      loginSubtitle: 'Masuk untuk mengelola booking, paket trip, homestay, diving, dan promo popup.',
      setupSubtitle:
        'Atur kata sandi admin pertama Anda untuk mengamankan panel pengelolaan travelespapua.com.',
      passwordLabel: 'Kata Sandi Admin',
      confirmPasswordLabel: 'Ulangi Kata Sandi',
      setupButton: 'Simpan & Masuk',
      loginButton: 'Masuk Panel Admin',
      logoutButton: 'Keluar',
      tabBookings: 'Booking Masuk',
      tabTrips: 'Paket Trip',
      tabHomestays: 'Akomodasi',
      tabDiving: 'Snorkeling & Diving',
      tabPromo: 'Popup Promo',
    },
    common: {
      loading: 'Memuat data perjalanan...',
      loadError: 'Tidak dapat memuat katalog saat ini.',
      retry: 'Coba Lagi',
      emptyState: 'Belum ada data untuk kategori ini.',
    },
  },
  en: {
    nav: {
      trips: 'Trips',
      homestays: 'Accommodations',
      diving: 'Snorkeling & Diving',
      about: 'About',
      admin: 'Admin',
      bookNow: 'Book Now',
    },
    hero: {
      kicker: 'Raja Ampat Archipelago · Southwest Papua',
      title: 'Explore the purest marine sanctuary in eastern Indonesia',
      subtitle:
        'Plan your Raja Ampat journey directly with local captains and guides — from overwater timber homestays and Cape Kri dive expeditions to private Piaynemo and Misool trips.',
      primaryCta: 'Book Your Trip',
      promoCta: 'View Trip Offer',
      stat1Label: 'Island Routes',
      stat1Value: '15+ Sites',
      stat2Label: 'Local Homestays',
      stat2Value: 'Verified',
      stat3Label: 'Dive Operators',
      stat3Value: 'Certified',
      stat4Label: 'Languages',
      stat4Value: '4 Spoken',
    },
    sections: {
      tripsEyebrow: 'Curated Expeditions',
      tripsTitle: 'Raja Ampat Trip Packages',
      tripsSubtitle:
        'Choose your route and duration. Click any package to open the full day-by-day itinerary popup.',
      homestaysEyebrow: 'Homestay · Resort · Guesthouse',
      homestaysTitle: 'Raja Ampat Accommodations',
      homestaysSubtitle:
        'Browse homestays, eco resorts, and harbor guesthouses with multi-photo galleries, full amenities, and transparent nightly rates.',
      divingEyebrow: 'Snorkeling · Fun Dive · Course · Liveaboard',
      divingTitle: 'Snorkeling & Diving in Raja Ampat',
      divingSubtitle:
        'Browse shallow reef snorkeling tours, fun dives, certification courses, and dive safaris with photos, equipment details, and clear pricing.',
      aboutEyebrow: 'About travelespapua.com',
      aboutTitle: 'Locally operated in Sorong and Waisai',
      aboutBody:
        'Founded by Papuan boat captains and divemasters, we connect domestic and international travelers directly with Raja Ampat islands through responsible local hosting.',
      aboutPoint1Title: 'Transparent Rates',
      aboutPoint1Text:
        'View clear pricing in both Indonesian Rupiah and USD with zero hidden booking fees.',
      aboutPoint2Title: 'Community Owned',
      aboutPoint2Text:
        'Every homestay booking directly supports families on Kri, Arborek, and Mansuar Islands.',
      aboutPoint3Title: 'Direct Confirmation',
      aboutPoint3Text:
        'Every online booking routes immediately to our operations desk at Waisai Harbor.',
      bookingBannerTitle: 'Ready to lock in your Raja Ampat dates?',
      bookingBannerSubtitle:
        'Complete our online reservation form in two minutes to hold your speedboat, homestay, and dive slots.',
      bookingBannerCta: 'Start Online Booking',
    },
    card: {
      perPerson: '/ person',
      perNightGuest: '/ night / guest',
      viewDetails: 'View Details',
      bookThis: 'Book',
      maxGuests: 'Max',
      capacity: 'Capacity',
      mealsIncluded: '3 daily meals',
      gearIncluded: 'Gear included',
      dives: 'Dives',
      maxDepth: 'Max depth',
      featured: 'Signature Route',
    },
    modal: {
      close: 'Close',
      itinerary: 'Day-by-Day Itinerary',
      highlights: 'Trip Highlights',
      includes: 'Included',
      excludes: 'Not Included',
      amenities: 'Homestay Amenities',
      diveSpecs: 'Dive Specifications',
      bookExperience: 'Book This Experience',
      dayPrefix: 'Day',
      promoLabel: 'Special Offer',
      validUntil: 'Valid until',
      discountOff: 'Save',
    },
    booking: {
      title: 'Online Booking Form',
      subtitle: 'Enter your guest details and arrival date in Sorong or Waisai.',
      categoryLabel: 'Service Category',
      catTrip: 'Trip Package',
      catHomestay: 'Accommodation',
      catDiving: 'Snorkeling & Diving',
      packageLabel: 'Select Package / Stay',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Sarah Jenkins',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'WhatsApp / Phone Number',
      phonePlaceholder: '+44 7700 900123',
      nationalityLabel: 'Nationality',
      nationalityPlaceholder: 'Australia / Germany / Japan',
      dateLabel: 'Check-in / Start Date',
      guestsLabel: 'Guests',
      nightsLabel: 'Nights',
      notesLabel: 'Special Requests (Optional)',
      notesPlaceholder: 'Flight number, scuba gear sizes, dietary notes...',
      totalEstimate: 'Estimated Total',
      submit: 'Submit Reservation',
      submitting: 'Saving Reservation...',
      receiptTitle: 'Reservation Received',
      receiptSubtitle:
        'Our travelespapua.com team will contact you shortly via email or WhatsApp to confirm boat schedules.',
      bookingCodeLabel: 'Booking Reference',
      statusPending: 'Pending Confirmation',
      doneButton: 'Back to Home',
      errors: {
        name_required: 'Please enter your full name (at least 2 characters).',
        email_invalid: 'Please enter a valid email address.',
        phone_invalid: 'Please enter a valid phone/WhatsApp number (at least 8 digits).',
        date_required: 'Please select a start or check-in date.',
        date_past: 'Date cannot be earlier than today.',
        guests_invalid: 'Guests must be between 1 and 30.',
        nights_invalid: 'Nights must be between 1 and 30.',
        submit_failed: 'Could not save your reservation. Please try again.',
      },
    },
    footer: {
      tagline:
        'Dedicated Raja Ampat travel operator for local homestays, scuba diving, and private island expeditions.',
      officeTitle: 'Harbor & Office',
      officeAddress: 'Jl. Yos Sudarso No. 18, Sorong & Waisai Pier, Raja Ampat',
      contactTitle: 'Contact',
      linksTitle: 'Navigation',
      copyright: '© 2026 travelespapua.com. All rights reserved.',
      adminPortal: 'Admin Portal',
    },
    admin: {
      backToSite: 'Back to Website',
      portalTitle: 'travelespapua.com Admin Panel',
      loginSubtitle: 'Sign in to manage bookings, trips, homestays, diving packages, and the promo popup.',
      setupSubtitle:
        'Create your initial admin password to protect the travelespapua.com management console.',
      passwordLabel: 'Admin Password',
      confirmPasswordLabel: 'Confirm Password',
      setupButton: 'Save & Enter',
      loginButton: 'Sign In',
      logoutButton: 'Sign Out',
      tabBookings: 'Bookings',
      tabTrips: 'Trips',
      tabHomestays: 'Accommodations',
      tabDiving: 'Snorkeling & Diving',
      tabPromo: 'Promo Popup',
    },
    common: {
      loading: 'Loading travel catalog...',
      loadError: 'Unable to load travel packages right now.',
      retry: 'Try Again',
      emptyState: 'No items listed in this category yet.',
    },
  },
  de: {
    nav: {
      trips: 'Touren',
      homestays: 'Unterkünfte',
      diving: 'Schnorcheln & Tauchen',
      about: 'Über uns',
      admin: 'Admin',
      bookNow: 'Jetzt buchen',
    },
    hero: {
      kicker: 'Raja Ampat Archipel · Südwestpapua',
      title: 'Entdecken Sie das unberührteste Meeresschutzgebiet Ostindonesiens',
      subtitle:
        'Planen Sie Ihre Raja-Ampat-Reise direkt mit lokalen Kapitänen – von Holzbungalows über dem Riff bis hin zu Tauchgängen am Cape Kri und Touren nach Piaynemo & Misool.',
      primaryCta: 'Reise buchen',
      promoCta: 'Sonderangebot',
      stat1Label: 'Inselrouten',
      stat1Value: '15+ Spots',
      stat2Label: 'Lokale Homestays',
      stat2Value: 'Geprüft',
      stat3Label: 'Tauchbasis',
      stat3Value: 'Zertifiziert',
      stat4Label: 'Sprachen',
      stat4Value: '4 Sprachen',
    },
    sections: {
      tripsEyebrow: 'Kuratierte Expeditionen',
      tripsTitle: 'Raja Ampat Reisepakete',
      tripsSubtitle:
        'Wählen Sie Route und Reisedauer. Klicken Sie auf ein Paket für den detaillierten Tagesablauf im Popup.',
      homestaysEyebrow: 'Homestay · Resort · Gästehaus',
      homestaysTitle: 'Unterkünfte in Raja Ampat',
      homestaysSubtitle:
        'Alle Homestays, Öko-Resorts und Gästehäuser mit Fotogalerie, Ausstattung und transparenten Preisen pro Nacht.',
      divingEyebrow: 'Schnorcheln · Fun Dive · Kurs · Safari',
      divingTitle: 'Schnorcheln & Tauchen in Raja Ampat',
      divingSubtitle:
        'Schnorcheltouren, Fun Dives, Tauchkurse und Safaris mit Fotogalerie, Ausrüstung und klaren Preisen.',
      aboutEyebrow: 'Über travelespapua.com',
      aboutTitle: 'Lokal geführt in Sorong und Waisai',
      aboutBody:
        'Gegründet von einheimischen Kapitänen und Divemastern verbinden wir internationale Gäste verantwortungsvoll mit den Inseln von Raja Ampat.',
      aboutPoint1Title: 'Transparente Preise',
      aboutPoint1Text: 'Klare Preise in Indonesischen Rupiah und USD ohne versteckte Gebühren.',
      aboutPoint2Title: 'Lokal verankert',
      aboutPoint2Text: 'Jede Buchung unterstützt direkt Familien auf Kri, Arborek und Mansuar.',
      aboutPoint3Title: 'Direkte Bestätigung',
      aboutPoint3Text: 'Alle Online-Anfragen gehen direkt an unser Team am Hafen in Waisai.',
      bookingBannerTitle: 'Bereit für Ihre Reise nach Raja Ampat?',
      bookingBannerSubtitle:
        'Reservieren Sie Speedboot, Homestay und Tauchplätze in nur zwei Minuten online.',
      bookingBannerCta: 'Online buchen',
    },
    card: {
      perPerson: '/ Person',
      perNightGuest: '/ Nacht / Gast',
      viewDetails: 'Details ansehen',
      bookThis: 'Buchen',
      maxGuests: 'Max.',
      capacity: 'Kapazität',
      mealsIncluded: '3 Mahlzeiten inkl.',
      gearIncluded: 'Ausrüstung inkl.',
      dives: 'Tauchgänge',
      maxDepth: 'Max. Tiefe',
      featured: 'Top-Route',
    },
    modal: {
      close: 'Schließen',
      itinerary: 'Reiseverlauf',
      highlights: 'Höhepunkte',
      includes: 'Inklusive',
      excludes: 'Nicht inklusive',
      amenities: 'Ausstattung',
      diveSpecs: 'Tauchdetails',
      bookExperience: 'Dieses Paket buchen',
      dayPrefix: 'Tag',
      promoLabel: 'Sonderangebot',
      validUntil: 'Gültig bis',
      discountOff: 'Rabatt',
    },
    booking: {
      title: 'Online-Buchungsformular',
      subtitle: 'Geben Sie Ihre Reisedaten und das Ankunftsdatum in Sorong oder Waisai ein.',
      categoryLabel: 'Kategorie',
      catTrip: 'Reisepaket',
      catHomestay: 'Unterkunft',
      catDiving: 'Schnorcheln & Tauchen',
      packageLabel: 'Paket / Unterkunft wählen',
      nameLabel: 'Vollständiger Name',
      namePlaceholder: 'z.B. Lukas Weber',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'name@beispiel.de',
      phoneLabel: 'WhatsApp / Telefon',
      phonePlaceholder: '+49 170 1234567',
      nationalityLabel: 'Staatsangehörigkeit',
      nationalityPlaceholder: 'Deutschland / Österreich / Schweiz',
      dateLabel: 'Check-in / Startdatum',
      guestsLabel: 'Gäste',
      nightsLabel: 'Nächte',
      notesLabel: 'Hinweise (Optional)',
      notesPlaceholder: 'Flugnummer, Tauchgrößen, Ernährungswünsche...',
      totalEstimate: 'Geschätzter Gesamtpreis',
      submit: 'Reservierung absenden',
      submitting: 'Wird gespeichert...',
      receiptTitle: 'Reservierung erhalten',
      receiptSubtitle:
        'Unser Team von travelespapua.com meldet sich in Kürze per E-Mail oder WhatsApp zur Bestätigung.',
      bookingCodeLabel: 'Buchungscode',
      statusPending: 'Bestätigung ausstehend',
      doneButton: 'Zur Startseite',
      errors: {
        name_required: 'Bitte geben Sie mindestens 2 Zeichen ein.',
        email_invalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
        phone_invalid: 'Bitte geben Sie eine gültige Telefonnummer ein.',
        date_required: 'Bitte wählen Sie ein Datum.',
        date_past: 'Das Datum darf nicht in der Vergangenheit liegen.',
        guests_invalid: 'Gästezahl zwischen 1 und 30.',
        nights_invalid: 'Nächte zwischen 1 und 30.',
        submit_failed: 'Speichern fehlgeschlagen. Bitte erneut versuchen.',
      },
    },
    footer: {
      tagline:
        'Spezialisierter Reiseveranstalter für Raja Ampat: Homestays, Tauchen und private Inseltouren.',
      officeTitle: 'Hafen & Büro',
      officeAddress: 'Jl. Yos Sudarso No. 18, Sorong & Pier Waisai, Raja Ampat',
      contactTitle: 'Kontakt',
      linksTitle: 'Navigation',
      copyright: '© 2026 travelespapua.com. Alle Rechte vorbehalten.',
      adminPortal: 'Admin-Portal',
    },
    admin: {
      backToSite: 'Zur Website',
      portalTitle: 'travelespapua.com Admin',
      loginSubtitle: 'Anmelden zur Verwaltung von Buchungen, Touren, Homestays, Tauchen und Popup.',
      setupSubtitle: 'Legen Sie Ihr erstes Admin-Passwort fest.',
      passwordLabel: 'Admin-Passwort',
      confirmPasswordLabel: 'Passwort bestätigen',
      setupButton: 'Speichern & öffnen',
      loginButton: 'Anmelden',
      logoutButton: 'Abmelden',
      tabBookings: 'Buchungen',
      tabTrips: 'Touren',
      tabHomestays: 'Unterkünfte',
      tabDiving: 'Schnorcheln & Tauchen',
      tabPromo: 'Promo-Popup',
    },
    common: {
      loading: 'Reiseangebote werden geladen...',
      loadError: 'Daten konnten nicht geladen werden.',
      retry: 'Erneut versuchen',
      emptyState: 'Noch keine Einträge in dieser Kategorie.',
    },
  },
  ja: {
    nav: {
      trips: 'ツアー',
      homestays: '宿泊施設',
      diving: 'シュノーケリング & ダイビング',
      about: '案内',
      admin: '管理',
      bookNow: '予約する',
    },
    hero: {
      kicker: 'ラジャアンパット諸島 · 南西パプア',
      title: 'インドネシア東部で最も美しい珊瑚の海へ',
      subtitle:
        '水上ホームステイ、ケープクリでのマンタダイビング、ピアイネモ・ミソール島ツアーを現地ガイドとともに直接手配します。',
      primaryCta: 'ツアーを予約',
      promoCta: '特別プランを見る',
      stat1Label: '案内エリア',
      stat1Value: '15+ 島々',
      stat2Label: 'ホームステイ',
      stat2Value: '現地確認済',
      stat3Label: 'ダイビング',
      stat3Value: '認定ガイド',
      stat4Label: '対応言語',
      stat4Value: '4言語対応',
    },
    sections: {
      tripsEyebrow: 'おすすめツアー',
      tripsTitle: 'ラジャアンパット旅行パッケージ',
      tripsSubtitle: 'ルートと日程をお選びください。各カードをクリックすると詳細日程がポップアップで表示されます。',
      homestaysEyebrow: 'ホームステイ · リゾート · ゲストハウス',
      homestaysTitle: 'ラジャアンパット宿泊施設',
      homestaysSubtitle: '全ホームステイ・エコリゾート・ゲストハウスの写真、設備、料金を一覧でご覧いただけます。',
      divingEyebrow: 'シュノーケリング · ファンダイブ · 講習 · サファリ',
      divingTitle: 'シュノーケリング & ダイビング',
      divingSubtitle: '浅瀬のシュノーケルツアー、ファンダイブ、講習コース、サファリの写真・機材・料金をまとめて比較できます。',
      aboutEyebrow: 'travelespapua.com について',
      aboutTitle: 'ソロン・ワイサイ拠点の現地オペレーター',
      aboutBody:
        'パプア出身の船長とダイブマスターが中心となり、国内外の旅行者をラジャアンパット本来の自然へとご案内しています。',
      aboutPoint1Title: '明瞭な料金表示',
      aboutPoint1Text: 'ルピアと米ドルでわかりやすい料金を表示します。',
      aboutPoint2Title: '地域コミュニティ支援',
      aboutPoint2Text: 'ホームステイのご予約はクリ島・アルボレク島の家族に直接還元されます。',
      aboutPoint3Title: '迅速な現地確認',
      aboutPoint3Text: 'オンライン予約はワイサイ港の運営チームへ即時届きます。',
      bookingBannerTitle: 'ラジャアンパット旅行をご計画中ですか？',
      bookingBannerSubtitle: 'スピードボート、ホームステイ、ダイビング枠を2分で仮予約できます。',
      bookingBannerCta: 'オンライン予約へ',
    },
    card: {
      perPerson: '/ 名',
      perNightGuest: '/ 泊 / 名',
      viewDetails: '詳細を見る',
      bookThis: '予約',
      maxGuests: '定員',
      capacity: '定員',
      mealsIncluded: '3食付き',
      gearIncluded: '機材レンタル付',
      dives: 'ダイブ',
      maxDepth: '最大水深',
      featured: '人気ルート',
    },
    modal: {
      close: '閉じる',
      itinerary: '日程表',
      highlights: 'ハイライト',
      includes: '料金に含まれるもの',
      excludes: '含まれないもの',
      amenities: '設備',
      diveSpecs: 'ダイビング詳細',
      bookExperience: 'このプランを予約',
      dayPrefix: '日目',
      promoLabel: '特別プロモーション',
      validUntil: '有効期限',
      discountOff: '割引',
    },
    booking: {
      title: 'オンライン予約フォーム',
      subtitle: '代表者様情報とソロンまたはワイサイ到着日をご入力ください。',
      categoryLabel: '予約種別',
      catTrip: 'ツアーパッケージ',
      catHomestay: '宿泊施設',
      catDiving: 'シュノーケリング & ダイビング',
      packageLabel: 'プラン・宿泊施設を選択',
      nameLabel: 'お名前（ローマ字）',
      namePlaceholder: '例: Kenji Sato',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'name@example.jp',
      phoneLabel: 'WhatsApp / 電話番号',
      phonePlaceholder: '+81 90 1234 5678',
      nationalityLabel: '国籍',
      nationalityPlaceholder: 'Japan / Indonesia / Germany',
      dateLabel: 'チェックイン / 開始日',
      guestsLabel: '人数',
      nightsLabel: '泊数',
      notesLabel: 'ご要望（任意）',
      notesPlaceholder: 'フライト便名、ダイビング機材サイズ、アレルギーなど',
      totalEstimate: 'お見積り合計',
      submit: '予約リクエスト送信',
      submitting: '送信中...',
      receiptTitle: 'ご予約を受け付けました',
      receiptSubtitle:
        '担当スタッフよりメールまたはWhatsAppにて乗船スケジュールをご連絡いたします。',
      bookingCodeLabel: '予約番号',
      statusPending: '確認待ち',
      doneButton: 'トップへ戻る',
      errors: {
        name_required: '2文字以上のお名前を入力してください。',
        email_invalid: '正しいメールアドレスを入力してください。',
        phone_invalid: '有効な電話番号を入力してください。',
        date_required: '日程を選択してください。',
        date_past: '本日以降の日付をお選びください。',
        guests_invalid: '人数は1〜30名で指定してください。',
        nights_invalid: '泊数は1〜30泊で指定してください。',
        submit_failed: '送信に失敗しました。もう一度お試しください。',
      },
    },
    footer: {
      tagline: 'ラジャアンパット専門のホームステイ・ダイビング・島巡り旅行サービス。',
      officeTitle: 'オフィス・港',
      officeAddress: 'Jl. Yos Sudarso No. 18, Sorong & Waisai Pier, Raja Ampat',
      contactTitle: 'お問い合わせ',
      linksTitle: 'メニュー',
      copyright: '© 2026 travelespapua.com. All rights reserved.',
      adminPortal: '管理画面',
    },
    admin: {
      backToSite: 'サイトへ戻る',
      portalTitle: 'travelespapua.com 管理パネル',
      loginSubtitle: '予約・ツアー・ホームステイ・ダイビング・ポップアップを管理します。',
      setupSubtitle: '管理画面保護のため初期パスワードを設定してください。',
      passwordLabel: '管理者パスワード',
      confirmPasswordLabel: 'パスワード確認',
      setupButton: '設定してログイン',
      loginButton: 'ログイン',
      logoutButton: 'ログアウト',
      tabBookings: '予約一覧',
      tabTrips: 'ツアー',
      tabHomestays: '宿泊施設',
      tabDiving: 'シュノーケリング & ダイビング',
      tabPromo: 'ポップアップ',
    },
    common: {
      loading: '旅行データを読み込み中...',
      loadError: 'データを取得できませんでした。',
      retry: '再試行',
      emptyState: '該当するプランはまだありません。',
    },
  },
};
