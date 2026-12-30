<?php

$editorialEntries = [
    'fields' => [
        'title' => ['Title', 'required'],
        'slug' => ['URL slug', 'required', 'slug', 'unique-slug'],
        'summary' => ['Summary', 'required', 'long'],
        'body' => ['Body', 'required', 'long', 'paragraphs'],
        'imageAlt' => ['Cover image description'],
    ],
    'sharedFields' => [
        'image' => ['Cover image', 'image'],
    ],
];

$defaultMenu = ['home', 'about', 'facility', 'industries', 'products', 'certificates', 'catalogues', 'articles', 'contact'];

return [
    'public_product_ids' => ['liquid-caustic-soda', 'hydrogen-peroxide', 'citric-acid-monohydrate', 'calcium-chloride'],
    'navigation_destinations' => [...$defaultMenu, 'privacy', 'custom'],

    'legacy_news_items' => [
        [
            'id' => 'product-catalogue-announcement',
            'en' => [
                'title' => 'Product catalogue available in English and Turkish',
                'slug' => 'product-catalogue-in-english-and-turkish',
                'summary' => 'The downloadable brochure brings together Duman Kimya’s four featured products.',
                'body' => "The Duman Kimya product catalogue is available in English and Turkish. It covers 50% liquid caustic soda, 50% hydrogen peroxide, citric acid monohydrate, and calcium chloride.\n\nEach product has a dedicated page with typical applications and available product details. Visit Catalogues to download your preferred edition.",
            ],
            'tr' => [
                'title' => 'Ürün kataloğu Türkçe ve İngilizce olarak yayımlandı',
                'slug' => 'urun-katalogu-turkce-ve-ingilizce',
                'summary' => 'İndirilebilir broşür, Duman Kimya’nın öne çıkan dört ürününü bir araya getiriyor.',
                'body' => "Duman Kimya ürün kataloğuna Türkçe ve İngilizce olarak ulaşabilirsiniz. Katalogda %50 sıvı kostik soda, %50 hidrojen peroksit, sitrik asit monohidrat ve kalsiyum klorür yer alıyor.\n\nHer ürüne ayrılan sayfada başlıca kullanım alanları ve mevcut ürün bilgileri bulunuyor. Tercih ettiğiniz dildeki PDF’yi Kataloglar sayfasından indirebilirsiniz.",
            ],
        ],
    ],

    'pages' => [
        'navigation' => [
            'title' => 'Main menu',
            'fields' => [],
            'entries' => [
                'label' => 'Menu link',
                'fields' => [
                    'label' => ['Menu label', 'menu-custom'],
                    'url' => ['Custom link', 'menu-custom', 'menu-url'],
                ],
                'sharedFields' => [
                    'destination' => ['Destination', 'menu-destination', 'required'],
                ],
            ],
            'defaultItems' => array_map(static fn (string $page): array => [
                'id' => $page,
                'en' => ['label' => null],
                'tr' => ['label' => null],
                'shared' => ['destination' => $page],
            ], $defaultMenu),
        ],
        'home' => [
            'title' => 'Home page',
            'fields' => [
                'heroTitle' => ['Headline', 'required'],
                'heroAccent' => ['Headline accent', 'required'],
                'heroSub' => ['Introduction', 'required', 'long'],
                'heroEyebrow' => ['Hero eyebrow'],
                'heroImage' => ['Hero image alt text'],
                'heroStats__0__0' => ['First statistic value'],
                'heroStats__0__1' => ['First statistic label'],
                'heroStats__1__0' => ['Second statistic value'],
                'heroStats__1__1' => ['Second statistic label'],
                'heroStats__2__0' => ['Third statistic value'],
                'heroStats__2__1' => ['Third statistic label'],
                'productsTitle' => ['Products heading'],
                'productsSub' => ['Products introduction', 'long'],
                'certTitle' => ['Certificates heading'],
                'certLink' => ['Certificates link label'],
                'industriesTitle' => ['Industries heading'],
                'valuesTitle' => ['Values heading'],
                'values__0__title' => ['First value heading'],
                'values__0__text' => ['First value description', 'long'],
                'values__1__title' => ['Second value heading'],
                'values__1__text' => ['Second value description', 'long'],
                'values__2__title' => ['Third value heading'],
                'values__2__text' => ['Third value description', 'long'],
                'bandTitle' => ['Quote banner heading'],
                'bandSub' => ['Quote banner description', 'long'],
            ],
            'sharedFields' => [
                'heroImage' => ['Replace hero photo', 'image'],
            ],
        ],
        'contact' => [
            'title' => 'Contact page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
                'formTitle' => ['Quote form heading'],
                'address' => ['Address label'],
                'phone' => ['Phone label'],
                'whatsapp' => ['WhatsApp label'],
                'email' => ['Email label'],
                'map' => ['Map link label'],
                'companyAddress' => ['Company address', 'long'],
            ],
            'sharedFields' => [
                'companyName' => ['Registered company name'],
                'taxNumber' => ['Tax number'],
                'phone' => ['Company phone', 'phone'],
                'whatsappNumber' => ['WhatsApp number (digits with country code)', 'digits'],
                'email' => ['Company email', 'email'],
                'mapUrl' => ['Map URL', 'url'],
            ],
        ],
        'privacy' => [
            'title' => 'Privacy policy page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'body' => ['Policy copy', 'required', 'long', 'paragraphs'],
            ],
        ],
        'certificates' => [
            'title' => 'Certificates page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
                'open' => ['Open certificate label'],
                'closeView' => ['Close certificate label'],
            ],
            'entries' => [
                'label' => 'Certificate',
                'fields' => [
                    'title' => ['Certificate title', 'required'],
                ],
                'sharedFields' => [
                    'issuer' => ['Issuer'],
                    'validUntil' => ['Validity date'],
                    'image' => ['Certificate image', 'image'],
                    'pdf' => ['Certificate PDF', 'pdf'],
                ],
            ],
        ],
        'about' => [
            'title' => 'About page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
                'body' => ['Company overview', 'required', 'long', 'paragraphs'],
                'factsTitle' => ['Company information heading'],
                'facts__0__0' => ['Founding label'],
                'facts__0__1' => ['Founding year'],
                'facts__1__0' => ['Location label'],
                'facts__1__1' => ['Location'],
                'facts__2__0' => ['Activities label'],
                'facts__2__1' => ['Activities'],
                'image' => ['Main image alt text'],
                'galleryTitle' => ['Gallery heading'],
                'gallery__0' => ['First photo alt text'],
                'gallery__1' => ['Second photo alt text'],
                'gallery__2' => ['Third photo alt text'],
                'gallery__3' => ['Fourth photo alt text'],
                'gallery__4' => ['Fifth photo alt text'],
                'gallery__5' => ['Sixth photo alt text'],
                'gallery__6' => ['Seventh photo alt text'],
            ],
            'sharedFields' => [
                'mainImage' => ['Replace main image', 'image'],
                'gallery0' => ['Replace first gallery photo', 'image'],
                'gallery1' => ['Replace second gallery photo', 'image'],
                'gallery2' => ['Replace third gallery photo', 'image'],
                'gallery3' => ['Replace fourth gallery photo', 'image'],
                'gallery4' => ['Replace fifth gallery photo', 'image'],
                'gallery5' => ['Replace sixth gallery photo', 'image'],
                'gallery6' => ['Replace seventh gallery photo', 'image'],
            ],
        ],
        'industries' => [
            'title' => 'Industries page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
                'productsUsed' => ['Related products heading'],
            ],
            'entries' => [
                'label' => 'Industry',
                'fields' => [
                    'name' => ['Industry name', 'required'],
                    'text' => ['Industry description', 'required', 'long'],
                ],
            ],
        ],
        'facility' => [
            'title' => 'Facility page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
                'tourTitle' => ['Photo tour heading'],
                'tourSub' => ['Photo tour introduction', 'long'],
            ],
        ],
        'articles' => [
            'title' => 'Articles',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
            ],
            'entries' => ['label' => 'Article'] + $editorialEntries,
            'defaultItems' => [
                [
                    'id' => 'prepare-a-quote-request',
                    'en' => [
                        'title' => 'What to include in a chemical supply quote request',
                        'slug' => 'what-to-include-in-a-quote-request',
                        'summary' => 'Tell us which product you need, the quantity, and where it should be delivered.',
                        'body' => "Start by selecting the product and entering the quantity and unit. If you have a required grade, concentration, or packaging format, add it to your message.\n\nInclude the delivery destination and any timing requirements. Mention which documents you need, such as a technical data sheet, safety data sheet, or certificate of analysis.\n\nSend the request through the contact form so the Duman Kimya team can reply with pricing and availability.",
                    ],
                    'tr' => [
                        'title' => 'Kimyasal tedarik teklif talebinde hangi bilgiler yer almalı?',
                        'slug' => 'teklif-talebinde-hangi-bilgiler-yer-almali',
                        'summary' => 'İhtiyacınız olan ürünü, miktarı ve teslimat yerini belirtin.',
                        'body' => "Önce ürünü seçip miktarı ve ölçü birimini girin. Belirli bir kalite sınıfı, derişim veya ambalaj biçimi gerekiyorsa bunu mesajınıza ekleyin.\n\nTeslimat yerini ve varsa teslimat tarihiyle ilgili gereksinimlerinizi belirtin. Teknik veri formu, güvenlik bilgi formu veya analiz sertifikası gibi ihtiyaç duyduğunuz belgeleri yazın.\n\nTalebinizi iletişim formundan gönderin. Duman Kimya ekibi fiyat ve stok bilgisiyle size dönüş yapacaktır.",
                    ],
                ],
            ],
        ],
        'catalogues' => [
            'title' => 'Catalogues',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
            ],
            'entries' => [
                'label' => 'Catalogue',
                'fields' => [
                    'title' => ['Title', 'required'],
                    'summary' => ['Description', 'required', 'long'],
                    'pdf' => ['Catalogue PDF', 'required', 'pdf'],
                ],
            ],
            'defaultItems' => [
                [
                    'id' => 'product-catalogue',
                    'en' => [
                        'title' => 'Duman Kimya Product Catalogue',
                        'summary' => 'Product profiles for liquid caustic soda, hydrogen peroxide, citric acid monohydrate, and calcium chloride.',
                        'pdf' => 'duman-product-catalogue-en.pdf',
                    ],
                    'tr' => [
                        'title' => 'Duman Kimya Ürün Kataloğu',
                        'summary' => 'Sıvı kostik soda, hidrojen peroksit, sitrik asit monohidrat ve kalsiyum klorür hakkında ürün bilgileri.',
                        'pdf' => 'duman-urun-katalogu-tr.pdf',
                    ],
                ],
            ],
        ],
        'products' => [
            'title' => 'Products page',
            'fields' => [
                'title' => ['Heading', 'required'],
                'sub' => ['Introduction', 'required', 'long'],
                'industries' => ['Typical industries heading'],
                'applications' => ['Applications heading'],
                'customers' => ['Typical customers heading'],
                'specs' => ['Specifications heading'],
                'downloads' => ['Documents heading'],
                'cas' => ['CAS number label'],
                'ec' => ['EC number label'],
                'molarMass' => ['Molar mass label'],
                'grade' => ['Grade label'],
                'packaging' => ['Packaging label'],
                'tbd' => ['Missing specification label'],
                'tds' => ['Technical data sheet label'],
                'sds' => ['Safety data sheet label'],
                'coa' => ['Certificate of analysis label'],
                'notAvailable' => ['Unavailable document label'],
                'quotePanel' => ['Product quote heading'],
                'quotePanelSub' => ['Product quote introduction', 'long'],
                'finderLabel' => ['Product finder tab'],
                'documentsLabel' => ['Document center tab'],
                'inquiryLabel' => ['Inquiry list tab'],
            ],
            'entries' => [
                'label' => 'Product',
                'fields' => [
                    'name' => ['Product name', 'required'],
                    'slug' => ['URL slug', 'required', 'slug'],
                    'summary' => ['Product description', 'required', 'long'],
                    'applications' => ['Applications (one per line)', 'long'],
                    'customers' => ['Typical customers', 'long'],
                    'grade' => ['Grade or purity'],
                    'packaging' => ['Packaging'],
                    'finderKeywords' => ['Product finder keywords and synonyms'],
                    'seoTitle' => ['SEO title'],
                    'seoDescription' => ['SEO description', 'long'],
                ],
                'sharedFields' => [
                    'formula' => ['Chemical formula'],
                    'cas' => ['CAS number'],
                    'ec' => ['EC number'],
                    'molarMass' => ['Molar mass'],
                    'industries' => ['Related industries', 'industries'],
                    'tds' => ['Technical data sheet', 'pdf'],
                    'documentVersion' => ['Public document revision / date'],
                    'sds' => ['Safety data sheet', 'pdf'],
                    'coa' => ['Certificate of analysis', 'pdf'],
                ],
            ],
        ],
    ],
];
