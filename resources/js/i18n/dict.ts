import type { Lang } from './config';

const en = {
    nav: {
        home: 'Home',
        products: 'Products',
        industries: 'Industries',
        certificates: 'Certificates',
        about: 'About',
        contact: 'Contact',
        privacy: 'Privacy policy',
    },
    cta: {
        quote: 'Request a quote',
        browse: 'Browse products',
        call: 'Call us',
        whatsapp: 'WhatsApp',
        viewProduct: 'View product',
        allCertificates: 'See certificates',
        download: 'Download PDF',
        menu: 'Menu',
        close: 'Close menu',
        skip: 'Skip to content',
    },
    brand: {
        name: 'Duman Kimya',
        tagline:
            'Industrial chemical raw materials: supply, import and export.',
    },
    home: {
        heroEyebrow: 'Industrial chemicals · Supply, import, export',
        heroTitle: 'Reliable industrial chemicals,',
        heroAccent: 'supplied with commitment.',
        heroStats: [
            ['5', 'core raw materials'],
            ['48%', 'liquid caustic, own production'],
            ['10', 'industries served'],
        ] as [string, string][],
        heroScroll: 'Scroll',
        heroSub:
            'Liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate for water treatment, textile, paper, detergents, food and more.',
        productsTitle: 'Our products',
        productsSub: 'Five core raw materials. Prices and stock on request.',
        certTitle: 'Quality you can verify.',
        certLink: 'See our certificates.',
        industriesTitle: 'Industries we serve',
        valuesTitle: 'How we work',
        values: [
            {
                title: 'Quality',
                text: 'We supply raw materials that meet the specification you order.',
            },
            {
                title: 'Credibility',
                text: 'We share certificates and documents openly, before you buy.',
            },
            {
                title: 'Commitment',
                text: 'We keep our word on quantities and delivery dates.',
            },
        ],
        bandTitle: 'Need a price or stock check?',
        bandSub:
            'Tell us the product, quantity and delivery location. We reply with pricing and availability.',
        heroImage: 'The Duman Kimya plant and warehouse',
    },
    products: {
        title: 'Products',
        sub: 'Industrial chemical raw materials, supplied in bulk and packaged form. Prices on request.',
        industries: 'Typical industries',
        specs: 'Specifications',
        downloads: 'Documents',
        cas: 'CAS number',
        grade: 'Grade / purity',
        packaging: 'Packaging options',
        documents: 'Available documents',
        tbd: '[to be provided by Duman Kimya]',
        tds: 'Technical data sheet (TDS)',
        sds: 'Safety data sheet (SDS)',
        coa: 'Certificate of analysis (CoA)',
        notAvailable: 'Available on request',
        quotePanel: 'Request a quote for this product',
        quotePanelSub: 'We will reply with price and availability.',
    },
    industries: {
        title: 'Industries',
        sub: 'Our raw materials are used across these sectors.',
        productsUsed: 'Related products',
    },
    certificates: {
        title: 'Certificates',
        sub: 'Quality and compliance documents. Download any certificate as PDF.',
        issuer: 'Issuer',
        validity: 'Valid until',
        placeholder: '[certificate image]',
        open: 'Open certificate',
        closeView: 'Close',
        pending: 'PDF to be supplied',
    },
    about: {
        title: 'About Duman Kimya',
        sub: 'We supply, import and export industrial chemical raw materials.',
        body: [
            'Duman Kimya supplies industrial chemical raw materials to factories and manufacturers.',
            'We focus on five core products: liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate. Our liquid caustic soda is our own production.',
            'Our customers are purchasing and technical teams who need consistent quality and a reliable supply.',
        ],
        factsTitle: 'Company information',
        facts: [
            ['Founded', '[year]'],
            ['Location', '[company address]'],
            ['Activities', 'Supply, import, export'],
        ] as [string, string][],
        image: 'Duman Kimya office building and plant',
        galleryTitle: 'Our facility',
        gallery: [
            'Production hall',
            'Warehouse exterior',
            'Loading area',
            'Main entrance',
            'Office building',
            'IBC tank storage',
            'Site yard',
        ],
    },
    contact: {
        title: 'Contact and quote request',
        sub: 'Send a request or reach us directly.',
        address: 'Address',
        phone: 'Phone',
        whatsapp: 'WhatsApp',
        email: 'Email',
        map: '[map placeholder]',
        formTitle: 'Request a quote',
    },
    privacy: {
        title: 'Privacy policy',
        body: [
            '[Privacy policy text to be supplied by Duman Kimya.]',
            'We use the data you send through the quote form only to answer your request.',
            'Analytics cookies load only after you accept them.',
        ],
    },
    form: {
        company: 'Company name',
        contact: 'Contact person',
        email: 'Email',
        phone: 'Phone or WhatsApp',
        country: 'Country',
        products: 'Product(s) of interest',
        other: 'Other',
        quantity: 'Estimated quantity',
        unit: 'Unit',
        kg: 'kg',
        tonne: 'tonne',
        delivery: 'Delivery location and timing',
        message: 'Message',
        consent: 'I agree to the processing of my data to answer this request.',
        submit: 'Send request',
        sending: 'Sending…',
        required: 'Required',
        success:
            'Thank you. We will reply with pricing and availability as soon as possible.',
        errors: {
            required: 'This field is required.',
            email: 'Enter a valid email address.',
            products: 'Select at least one product.',
            consent: 'Please accept to continue.',
            number: 'Enter a valid number.',
            tooLong: 'This text is too long.',
            rate: 'Too many requests. Please try again in a few minutes.',
            generic:
                'Your request could not be sent. Please try again or call us.',
        },
    },
    footer: {
        contact: 'Contact',
        pages: 'Pages',
        language: 'Language',
        rights: 'All rights reserved.',
    },
    cookie: {
        text: 'We use analytics cookies to improve this site, only with your consent.',
        accept: 'Accept',
        decline: 'Decline',
        more: 'Privacy policy',
    },
    breadcrumb: 'Breadcrumb',
    notFound: 'Page not found',
    meta: {
        home: {
            title: 'Duman Kimya — Industrial chemical raw materials',
            description:
                'Liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate. Supply, import and export. Request a quote.',
        },
        products: {
            title: 'Products — Duman Kimya',
            description:
                'Liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate. Prices and stock on request.',
        },
        industries: {
            title: 'Industries we serve — Duman Kimya',
            description:
                'Water treatment, textile, paper, detergents, food, pharmaceuticals, oil and gas, construction and more.',
        },
        certificates: {
            title: 'Certificates — Duman Kimya',
            description:
                'Download Duman Kimya quality and compliance certificates as PDF.',
        },
        about: {
            title: 'About — Duman Kimya',
            description:
                'Duman Kimya supplies, imports and exports industrial chemical raw materials.',
        },
        contact: {
            title: 'Contact and quote request — Duman Kimya',
            description:
                'Request a price and stock check for industrial chemicals. Phone, WhatsApp and email.',
        },
        privacy: {
            title: 'Privacy policy — Duman Kimya',
            description: 'How Duman Kimya handles your data.',
        },
    },
};

export type Dict = typeof en;

const tr: Dict = {
    nav: {
        home: 'Ana Sayfa',
        products: 'Ürünler',
        industries: 'Sektörler',
        certificates: 'Sertifikalar',
        about: 'Hakkımızda',
        contact: 'İletişim',
        privacy: 'Gizlilik politikası',
    },
    cta: {
        quote: 'Teklif İsteyin',
        browse: 'Ürünleri İnceleyin',
        call: 'Bizi arayın',
        whatsapp: 'WhatsApp',
        viewProduct: 'Ürünü inceleyin',
        allCertificates: 'Sertifikaları görün',
        download: 'PDF indir',
        menu: 'Menü',
        close: 'Menüyü kapat',
        skip: 'İçeriğe geç',
    },
    brand: {
        name: 'Duman Kimya',
        tagline:
            'Endüstriyel kimyasal hammadde tedariki, ithalatı ve ihracatı.',
    },
    home: {
        heroEyebrow: 'Endüstriyel kimyasallar · Tedarik, ithalat, ihracat',
        heroTitle: 'Güvenilir endüstriyel kimyasallar,',
        heroAccent: 'taahhütle tedarik.',
        heroStats: [
            ['5', 'temel hammadde'],
            ['%48', 'sıvı kostik, kendi üretimimiz'],
            ['10', 'hizmet verilen sektör'],
        ],
        heroScroll: 'Kaydırın',
        heroSub:
            'Su arıtma, tekstil, kâğıt, deterjan, gıda ve daha birçok sektör için sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat.',
        productsTitle: 'Ürünlerimiz',
        productsSub: 'Beş temel hammadde. Fiyat ve stok bilgisi talep üzerine.',
        certTitle: 'Doğrulayabileceğiniz kalite.',
        certLink: 'Sertifikalarımızı görün.',
        industriesTitle: 'Hizmet verdiğimiz sektörler',
        valuesTitle: 'Çalışma anlayışımız',
        values: [
            {
                title: 'Kalite',
                text: 'Sipariş ettiğiniz spesifikasyona uygun hammadde tedarik ederiz.',
            },
            {
                title: 'Güvenilirlik',
                text: 'Sertifika ve belgelerimizi satın almadan önce açıkça paylaşırız.',
            },
            {
                title: 'Taahhüt',
                text: 'Miktar ve teslim tarihlerinde sözümüzü tutarız.',
            },
        ],
        bandTitle: 'Fiyat veya stok bilgisi mi gerekiyor?',
        bandSub:
            'Ürünü, miktarı ve teslimat yerini yazın. Fiyat ve stok bilgisiyle size dönelim.',
        heroImage: 'Duman Kimya tesisinde IBC tanklarıyla depolama alanı',
    },
    products: {
        title: 'Ürünler',
        sub: 'Dökme ve ambalajlı endüstriyel kimyasal hammaddeler. Fiyatlar talep üzerine.',
        industries: 'Kullanıldığı sektörler',
        specs: 'Teknik özellikler',
        downloads: 'Belgeler',
        cas: 'CAS numarası',
        grade: 'Kalite / saflık',
        packaging: 'Ambalaj seçenekleri',
        documents: 'Mevcut belgeler',
        tbd: '[Duman Kimya tarafından sağlanacak]',
        tds: 'Teknik veri formu (TDS)',
        sds: 'Güvenlik bilgi formu (SDS)',
        coa: 'Analiz sertifikası (CoA)',
        notAvailable: 'Talep üzerine',
        quotePanel: 'Bu ürün için teklif isteyin',
        quotePanelSub: 'Fiyat ve stok bilgisiyle size dönüş yapacağız.',
    },
    industries: {
        title: 'Sektörler',
        sub: 'Hammaddelerimiz bu sektörlerde kullanılıyor.',
        productsUsed: 'İlgili ürünler',
    },
    certificates: {
        title: 'Sertifikalar',
        sub: 'Kalite ve uygunluk belgelerimiz. Her sertifikayı PDF olarak indirebilirsiniz.',
        issuer: 'Veren kuruluş',
        validity: 'Geçerlilik',
        placeholder: '[sertifika görseli]',
        open: 'Sertifikayı aç',
        closeView: 'Kapat',
        pending: 'PDF eklenecek',
    },
    about: {
        title: 'Duman Kimya hakkında',
        sub: 'Endüstriyel kimyasal hammadde tedariki, ithalatı ve ihracatı yapıyoruz.',
        body: [
            'Duman Kimya, fabrikalara ve üreticilere endüstriyel kimyasal hammadde tedarik eder.',
            'Beş temel ürüne odaklanıyoruz: sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat. Sıvı kostik sodamız kendi üretimimizdir.',
            'Müşterilerimiz, istikrarlı kalite ve güvenilir tedarik arayan satın alma ve teknik ekiplerdir.',
        ],
        factsTitle: 'Şirket bilgileri',
        facts: [
            ['Kuruluş', '[yıl]'],
            ['Konum', '[şirket adresi]'],
            ['Faaliyetler', 'Tedarik, ithalat, ihracat'],
        ],
        image: 'Duman Kimya idari bina ve tesis',
        galleryTitle: 'Tesisimiz',
        gallery: [
            'Üretim alanı',
            'Depo dış cephe',
            'Yükleme alanı',
            'Ana giriş',
            'İdari bina',
            'IBC tank depolama',
            'Saha',
        ],
    },
    contact: {
        title: 'İletişim ve teklif talebi',
        sub: 'Talebinizi gönderin ya da bize doğrudan ulaşın.',
        address: 'Adres',
        phone: 'Telefon',
        whatsapp: 'WhatsApp',
        email: 'E-posta',
        map: '[harita alanı]',
        formTitle: 'Teklif isteyin',
    },
    privacy: {
        title: 'Gizlilik politikası',
        body: [
            '[Gizlilik politikası metni Duman Kimya tarafından sağlanacak.]',
            'Teklif formuyla gönderdiğiniz bilgileri yalnızca talebinizi yanıtlamak için kullanırız.',
            'Analiz çerezleri yalnızca onay vermenizden sonra yüklenir.',
        ],
    },
    form: {
        company: 'Şirket adı',
        contact: 'Yetkili kişi',
        email: 'E-posta',
        phone: 'Telefon veya WhatsApp',
        country: 'Ülke',
        products: 'İlgilendiğiniz ürün(ler)',
        other: 'Diğer',
        quantity: 'Tahmini miktar',
        unit: 'Birim',
        kg: 'kg',
        tonne: 'ton',
        delivery: 'Teslimat yeri ve zamanı',
        message: 'Mesaj',
        consent:
            'Verilerimin bu talebi yanıtlamak amacıyla işlenmesini kabul ediyorum.',
        submit: 'Talebi gönder',
        sending: 'Gönderiliyor…',
        required: 'Zorunlu',
        success:
            'Teşekkürler. Fiyat ve stok bilgisiyle en kısa sürede size dönüş yapacağız.',
        errors: {
            required: 'Bu alan zorunludur.',
            email: 'Geçerli bir e-posta adresi girin.',
            products: 'En az bir ürün seçin.',
            consent: 'Devam etmek için onay verin.',
            number: 'Geçerli bir sayı girin.',
            tooLong: 'Metin çok uzun.',
            rate: 'Çok fazla talep gönderildi. Lütfen birkaç dakika sonra tekrar deneyin.',
            generic:
                'Talebiniz gönderilemedi. Lütfen tekrar deneyin ya da bizi arayın.',
        },
    },
    footer: {
        contact: 'İletişim',
        pages: 'Sayfalar',
        language: 'Dil',
        rights: 'Tüm hakları saklıdır.',
    },
    cookie: {
        text: 'Siteyi geliştirmek için yalnızca onayınızla analiz çerezleri kullanıyoruz.',
        accept: 'Kabul et',
        decline: 'Reddet',
        more: 'Gizlilik politikası',
    },
    breadcrumb: 'Sayfa yolu',
    notFound: 'Sayfa bulunamadı',
    meta: {
        home: {
            title: 'Duman Kimya — Endüstriyel kimyasal hammaddeler',
            description:
                'Sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat tedariki, ithalatı ve ihracatı. Teklif isteyin.',
        },
        products: {
            title: 'Ürünler — Duman Kimya',
            description:
                'Sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat. Fiyat ve stok bilgisi talep üzerine.',
        },
        industries: {
            title: 'Sektörler — Duman Kimya',
            description:
                'Su arıtma, tekstil, kâğıt, deterjan, gıda, ilaç, petrol ve gaz, inşaat ve daha fazlası.',
        },
        certificates: {
            title: 'Sertifikalar — Duman Kimya',
            description:
                'Duman Kimya kalite ve uygunluk sertifikalarını PDF olarak indirin.',
        },
        about: {
            title: 'Hakkımızda — Duman Kimya',
            description:
                'Duman Kimya endüstriyel kimyasal hammadde tedariki, ithalatı ve ihracatı yapar.',
        },
        contact: {
            title: 'İletişim ve teklif talebi — Duman Kimya',
            description:
                'Endüstriyel kimyasallar için fiyat ve stok bilgisi isteyin. Telefon, WhatsApp ve e-posta.',
        },
        privacy: {
            title: 'Gizlilik politikası — Duman Kimya',
            description: 'Duman Kimya kişisel verilerinizi nasıl işler.',
        },
    },
};

export const DICT: Record<Lang, Dict> = { en, tr };
export const t = (lang: Lang) => DICT[lang];
