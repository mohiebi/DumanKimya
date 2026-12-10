<?php

use Inertia\Testing\AssertableInertia as Assert;

test('redirects the bare homepage to the language for the visitor IP', function (string $ip, string $locale) {
    $this->withServerVariables(['REMOTE_ADDR' => $ip])
        ->withHeader('Accept-Language', $locale === 'tr' ? 'en-US' : 'tr-TR')
        ->get(route('home', ['utm_source' => 'example']))
        ->assertRedirectToRoute("site.{$locale}.home", ['utm_source' => 'example'])
        ->assertHeader('Cache-Control', 'no-store, private');
})->with([
    'Türkiye IPv4 first address' => ['185.95.0.0', 'tr'],
    'Türkiye IPv4 last address' => ['185.95.3.255', 'tr'],
    'outside the Türkiye IPv4 range' => ['185.95.4.0', 'en'],
    'Türkiye IPv6' => ['2001:678:1a4::1', 'tr'],
    'outside the Türkiye IPv6 ranges' => ['2606:4700:4700::1111', 'en'],
    'IPv4-mapped IPv6' => ['::ffff:185.95.0.1', 'tr'],
    'unknown country' => ['192.0.2.1', 'en'],
]);

test('uses the forwarded visitor IP from a configured proxy', function () {
    config(['trustedproxy.proxies' => '10.0.0.10']);

    $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.10'])
        ->withHeader('X-Forwarded-For', '185.95.0.1')
        ->get(route('home'))
        ->assertRedirectToRoute('site.tr.home');
});

test('uses the connection IP when the sender is not a trusted proxy', function () {
    config(['trustedproxy.proxies' => '10.0.0.10']);

    $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.1'])
        ->withHeader('X-Forwarded-For', '185.95.0.1')
        ->get(route('home'))
        ->assertRedirectToRoute('site.en.home');
});

test('renders the localized site page for a direct visit', function (string $url, string $language, string $name) {
    $response = $this->withServerVariables(['REMOTE_ADDR' => $language === 'tr' ? '192.0.2.1' : '185.95.0.1'])->get($url);

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/index')
        ->where('lang', $language)
        ->where('page', $name));
})->with([
    ['/en', 'en', 'home'],
    ['/tr', 'tr', 'home'],
    ['/en/facility', 'en', 'facility'],
    ['/tr/tesis', 'tr', 'facility'],
    ['/en/products', 'en', 'products'],
    ['/tr/urunler', 'tr', 'products'],
    ['/en/industries', 'en', 'industries'],
    ['/tr/sektorler', 'tr', 'industries'],
    ['/en/certificates', 'en', 'certificates'],
    ['/tr/sertifikalar', 'tr', 'certificates'],
    ['/en/about', 'en', 'about'],
    ['/tr/hakkimizda', 'tr', 'about'],
    ['/en/contact', 'en', 'contact'],
    ['/tr/iletisim', 'tr', 'contact'],
    ['/en/privacy', 'en', 'privacy'],
    ['/tr/gizlilik', 'tr', 'privacy'],
]);

test('renders the localized product details for a direct visit', function (string $path, string $language, string $slug) {
    $response = $this->get($path);

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/product')
        ->where('lang', $language)
        ->where('slug', $slug));
})->with([
    ['/en/products/liquid-caustic-soda', 'en', 'liquid-caustic-soda'],
    ['/tr/urunler/sivi-kostik-soda', 'tr', 'sivi-kostik-soda'],
    ['/en/products/hydrogen-peroxide', 'en', 'hydrogen-peroxide'],
    ['/tr/urunler/hidrojen-peroksit', 'tr', 'hidrojen-peroksit'],
    ['/en/products/citric-acid-monohydrate', 'en', 'citric-acid-monohydrate'],
    ['/tr/urunler/sitrik-asit-monohidrat', 'tr', 'sitrik-asit-monohidrat'],
    ['/en/products/calcium-chloride', 'en', 'calcium-chloride'],
    ['/tr/urunler/kalsiyum-klorur', 'tr', 'kalsiyum-klorur'],
]);

test('returns 404 for a slug outside the localized catalog', function (string $path) {
    $this->get($path)->assertNotFound();
})->with([
    '/en/products/unknown',
    '/tr/urunler/liquid-caustic-soda',
    '/en/products/flake-caustic-soda',
    '/tr/urunler/aluminyum-sulfat',
]);
