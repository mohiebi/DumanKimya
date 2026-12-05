<?php

return [
    'pages' => [
        'home' => [
            'title' => 'Home page',
            'fields' => [
                'heroTitle' => ['Headline', 'required'],
                'heroAccent' => ['Headline accent', 'required'],
                'heroSub' => ['Introduction', 'required', 'long'],
                'heroEyebrow' => ['Hero eyebrow'],
                'heroImage' => ['Hero image alt text'],
                'heroScroll' => ['Scroll label'],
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
                'placeholder' => ['Image placeholder text'],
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
    ],
];
