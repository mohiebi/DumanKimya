<?php

use Inertia\Testing\AssertableInertia as Assert;

test('returns a successful response', function () {
    $response = $this->get(route('home'));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('welcome'));
});

test('renders the localized site page for a direct visit', function (string $url, string $language, string $name) {
    $response = $this->get($url);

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
