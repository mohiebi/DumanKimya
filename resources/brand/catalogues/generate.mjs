import { execFile } from 'node:child_process';
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const browser = process.argv[2];
if (!browser)
    throw new Error('Pass the path to a Chromium browser executable.');

const read = (path, encoding) =>
    readFile(new URL(path, import.meta.url), encoding);
const dataUrl = async (path, type) =>
    `data:${type};base64,${(await read(path)).toString('base64')}`;
const productIds = [
    'liquid-caustic-soda',
    'hydrogen-peroxide',
    'citric-acid-monohydrate',
    'calcium-chloride',
];
const catalog = JSON.parse(
    await read('../../js/data/catalog-defaults.json', 'utf8'),
);
const company = JSON.parse(
    await read('../../js/data/company-details.json', 'utf8'),
);
const brand = await read('../../css/brand.css', 'utf8');
const colors = brand
    .match(/--brand-(?:orange|charcoal|white|rust|amber|yellow):[^;]+;/g)
    .join('');
const [font, lightLogo, darkLogo] = await Promise.all([
    dataUrl('../InterVariable.woff2', 'font/woff2'),
    dataUrl('../duman-lockup.svg', 'image/svg+xml'),
    dataUrl('../duman-lockup-on-charcoal.svg', 'image/svg+xml'),
]);
const products = await Promise.all(
    productIds.map(async (id) => ({
        ...catalog.find((product) => product.id === id),
        image: await dataUrl(
            `../../js/assets/products/${id}.webp`,
            'image/webp',
        ),
    })),
);

const copy = {
    en: {
        filename: 'duman-product-catalogue-en.pdf',
        title: 'Product catalogue',
        subtitle: 'Industrial chemical raw materials',
        introduction:
            'Duman Kimya produces liquid caustic soda in Ergene, Tekirdağ, and supplies chemical raw materials to industrial customers.',
        index: 'Inside this catalogue',
        formula: 'Chemical formula',
        grade: 'Grade / concentration',
        applications: 'Applications',
        customers: 'Typical customers',
        enquiry: 'Discuss your requirements',
        terms: 'Contact our sales team for grade, packaging, availability and product documentation.',
    },
    tr: {
        filename: 'duman-urun-katalogu-tr.pdf',
        title: 'Ürün kataloğu',
        subtitle: 'Endüstriyel kimyasal hammaddeler',
        introduction:
            'Duman Kimya, Tekirdağ Ergene’de sıvı kostik soda üretir ve sanayi müşterilerine kimyasal hammadde tedarik eder.',
        index: 'Katalog içeriği',
        formula: 'Kimyasal formül',
        grade: 'Kalite sınıfı / derişim',
        applications: 'Kullanım alanları',
        customers: 'Başlıca müşteri grupları',
        enquiry: 'İhtiyaçlarınızı görüşelim',
        terms: 'Kalite sınıfı, ambalaj, stok durumu ve ürün belgeleri için satış ekibimizle iletişime geçin.',
    },
};

const escape = (text) =>
    String(text).replace(
        /[&<>"']/g,
        (character) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            })[character],
    );
const pageNumber = (index) => String(index + 2).padStart(2, '0');
const email = escape(company.email);

function cover(lang, labels) {
    return `
        <section class="page cover">
            <header class="cover-header">
                <img class="logo" src="${darkLogo}" alt="Duman">
                <h1>${labels.title}</h1>
                <p class="subtitle">${labels.subtitle}</p>
                <p class="introduction">${labels.introduction}</p>
            </header>
            <div class="cover-images">${products.map(({ image }) => `<img src="${image}" alt="">`).join('')}</div>
            <div class="cover-index">
                <h2>${labels.index}</h2>
                <ol>${products
                    .map(
                        (product, index) => `
                    <li><a href="#${product.id}"><span>${escape(product[lang].name)}</span><b>${pageNumber(index)}</b></a></li>
                `,
                    )
                    .join('')}</ol>
            </div>
            <footer><span>${escape(company.address)}</span><a href="mailto:${email}">${email}</a></footer>
        </section>`;
}

function productPage(product, index, lang, labels) {
    const { name, summary, grade, customers, applications } = product[lang];
    const { formula, cas, ec, molarMass } = product.shared;
    const specifications = [
        [labels.formula, formula],
        [labels.grade, grade],
        ['CAS', cas],
        ['EC', ec],
        ['M', molarMass],
    ].filter(([, value]) => value);

    return `
        <section class="page product" id="${product.id}">
            <header class="product-header">
                <img class="logo" src="${lightLogo}" alt="Duman">
                <p>${labels.title}</p>
            </header>
            <div class="product-title">
                <h1>${escape(name)}</h1>
                <span>${escape(formula)}</span>
            </div>
            <p class="summary">${escape(summary)}</p>
            <img class="product-image" src="${product.image}" alt="">
            <div class="product-body">
                <div>
                    <h2>${labels.applications}</h2>
                    <ul>${applications
                        .split('\n')
                        .map((item) => `<li>${escape(item)}</li>`)
                        .join('')}</ul>
                </div>
                <div class="product-sidebar">
                    <dl>${specifications.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
                    <h2>${labels.customers}</h2>
                    <p>${escape(customers)}</p>
                </div>
            </div>
            <aside class="product-enquiry">
                <div><h2>${labels.enquiry}</h2><p>${labels.terms}</p></div>
                <a href="mailto:${email}">${email}</a>
            </aside>
            <footer><span>${labels.title}</span><b>${pageNumber(index)}</b></footer>
        </section>`;
}

function brochure(lang, labels) {
    return `<!doctype html>
    <html lang="${lang}">
    <head>
      <meta charset="UTF-8">
      <title>Duman Kimya · ${labels.title}</title>
      <style>
        @font-face { font-family: Inter; src: url(${font}) format("woff2"); font-weight: 100 900; }
        @page { size: A4; margin: 0; }
        :root { ${colors} }
        * { box-sizing: border-box; }
        body { margin: 0; color: var(--brand-charcoal); background: var(--brand-white); font: 10pt/1.45 Inter, sans-serif; print-color-adjust: exact; }
        h1, h2, p, ul, ol, dl, dd { margin: 0; }
        a { color: inherit; }
        .page { width: 210mm; height: 296.8mm; position: relative; break-after: page; }
        .page:last-child { break-after: auto; }
        .logo { display: block; width: 46mm; height: auto; }
        .cover-header { height: 117mm; padding: 17mm 16mm 10mm; background: var(--brand-charcoal); color: var(--brand-white); border-bottom: 2mm solid var(--brand-orange); }
        .cover h1 { margin-top: 21mm; font-size: 47pt; font-weight: 900; line-height: 1.03; letter-spacing: -.055em; }
        .subtitle { margin-top: 3mm; color: var(--brand-amber); font-size: 16pt; font-weight: 700; }
        .introduction { margin-top: 5mm; max-width: 133mm; font-size: 12pt; font-weight: 300; }
        .cover-images { display: grid; grid-template-columns: repeat(4, 1fr); height: 92mm; overflow: hidden; background: var(--brand-charcoal); }
        .cover-images img { width: 100%; height: 92mm; object-fit: cover; border-right: 1px solid var(--brand-white); }
        .cover-images img:last-child { border: 0; }
        .cover-index { padding: 10mm 16mm 0; }
        h2 { font-size: 11pt; font-weight: 700; }
        .cover-index h2 { margin-bottom: 4mm; font-size: 16pt; font-weight: 900; }
        .cover-index ol { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 8mm; list-style: none; padding: 0; }
        .cover-index a { display: flex; justify-content: space-between; gap: 3mm; align-items: baseline; padding: 3mm 0; border-top: 1px solid #d5d5d5; font-weight: 700; text-decoration: none; }
        .cover-index b, .product-title span { color: var(--brand-rust); }
        .product { padding: 13mm 16mm; }
        .product-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 5mm; border-bottom: 1px solid #d5d5d5; font-weight: 700; }
        .product-header .logo { width: 38mm; }
        .product-title { display: flex; align-items: baseline; justify-content: space-between; gap: 4mm; margin-top: 7mm; }
        .product-title h1 { font-size: 29pt; font-weight: 900; line-height: 1.12; letter-spacing: -.045em; }
        .product-title span { flex: none; font-size: 17pt; font-weight: 700; }
        .summary { margin: 3mm 0 5mm; max-width: 156mm; font-size: 11pt; }
        .product-image { display: block; width: 100%; height: 67mm; object-fit: cover; border-bottom: 1.4mm solid var(--brand-orange); }
        .product-body { display: grid; grid-template-columns: 1.4fr 1fr; gap: 8mm; margin-top: 7mm; }
        .product-body h2 { margin-bottom: 2mm; }
        .product-body ul { padding-left: 4mm; }
        .product-body li { padding-left: .5mm; margin-bottom: 1.5mm; }
        .product-body li::marker { color: var(--brand-rust); }
        .product-sidebar dl { margin-bottom: 4mm; padding: 1mm 4mm; background: #f3f3f3; font-size: 9pt; }
        .product-sidebar dl div { display: grid; grid-template-columns: 1fr 1.05fr; gap: 2mm; align-items: baseline; padding: 2mm 0; border-bottom: 1px solid #d5d5d5; }
        .product-sidebar dl div:last-child { border: 0; }
        .product-sidebar dd { font-weight: 700; }
        .product-sidebar p { font-size: 9.5pt; }
        .product-enquiry { position: absolute; bottom: 23mm; left: 16mm; right: 16mm; display: flex; align-items: center; justify-content: space-between; gap: 5mm; padding: 4mm; border-left: 1mm solid var(--brand-orange); background: #f3f3f3; }
        .product-enquiry p { margin-top: 1mm; font-size: 9pt; }
        .product-enquiry a { flex: none; font-weight: 700; color: var(--brand-rust); }
        footer { position: absolute; bottom: 10mm; left: 16mm; right: 16mm; display: flex; justify-content: space-between; gap: 4mm; border-top: 1px solid #d5d5d5; padding-top: 3mm; font-size: 8.5pt; }
        footer a { font-weight: 700; }
      </style>
    </head>
    <body>${cover(lang, labels)}${products.map((product, index) => productPage(product, index, lang, labels)).join('')}</body>
    </html>`;
}

const tempRoot = await realpath(tmpdir());
const tempPrefix = 'duman-catalogue-';
const temporary = await mkdtemp(join(tempRoot, tempPrefix));
try {
    for (const [lang, labels] of Object.entries(copy)) {
        const html = join(temporary, `catalogue-${lang}.html`);
        const pdf = fileURLToPath(new URL(labels.filename, import.meta.url));
        await writeFile(html, brochure(lang, labels));
        await promisify(execFile)(
            browser,
            [
                '--headless',
                '--disable-gpu',
                '--no-first-run',
                '--no-pdf-header-footer',
                `--user-data-dir=${join(temporary, 'browser')}`,
                `--print-to-pdf=${pdf}`,
                pathToFileURL(html).href,
            ],
            { timeout: 60000 },
        );
    }
} finally {
    const resolved = await realpath(temporary);
    if (
        dirname(resolved) === tempRoot &&
        basename(resolved).startsWith(tempPrefix)
    ) {
        await rm(resolved, { recursive: true, force: true });
    }
}
