<?php

return [
    'assistant' => [
        'key' => env('DUMAN_AI_KEY'),
        'model' => env('DUMAN_AI_MODEL', 'gpt-4.1-mini'),
        'faq' => [
            'Can I ask about a material outside the catalog?' => 'Choose Other and describe the material in the message. Sales will check availability.',
            'What are the price and lead time?' => 'Sales can confirm pricing and lead time. Include the material, quantity and destination if known.',
            'Where is your facility?' => 'Use the published facility information and contact address.',
            'How do I request a quote?' => 'Specify your materials, company, contact name and email. Review and consent before sending. Quantity and delivery details are optional.',
            'Can I request a meeting?' => 'Include your preferred time and time zone in the request. Sales must confirm the appointment.',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
