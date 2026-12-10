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
const printStyles = await readFile(
    new URL('./print.css', import.meta.url),
    'utf8',
);
const colors = brand
    .match(/--brand-(?:orange|charcoal|white|rust|amber|yellow):[^;]+;/g)
    .join('');
const [font, darkLogo] = await Promise.all([
    dataUrl('../InterVariable.woff2', 'font/woff2'),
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
        next: 'Next product',
        contact: 'Contact',
        online: 'View online catalogue',
        onlinePath: '/en/catalogues/product-catalogue',
        mass: 'Molar mass',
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
        next: 'Sonraki ürün',
        contact: 'İletişim',
        online: 'Çevrimiçi kataloğu aç',
        onlinePath: '/tr/kataloglar/urun-katalogu',
        mass: 'Molar kütle',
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
        <section class="page cover" id="cover">
            <img class="page-image cover-image" src="${products[0].image}" alt="">
            <header class="cover-header">
                <img class="logo" src="${darkLogo}" alt="Duman">
            </header>
            <div class="cover-copy">
                <p class="subtitle">${labels.subtitle}</p>
                <h1>${labels.title}</h1>
                <p class="introduction">${labels.introduction}</p>
            </div>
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
            <footer>
                <a href="https://dumankimya.com${labels.onlinePath}">${labels.online}</a>
                <a href="mailto:${email}">${email}</a>
            </footer>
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
        [labels.mass, molarMass],
    ].filter(([, value]) => value);

    return `
        <section class="page product product-${index % 2 === 0 ? 'bleed' : 'split'}" id="${product.id}">
            <div class="product-hero">
                <img class="page-image product-image" src="${product.image}" alt="">
                <header class="product-header">
                    <img class="logo" src="${darkLogo}" alt="Duman">
                </header>
                <div class="product-title">
                    <p class="formula">${escape(formula)}</p>
                    <h1>${escape(name)}</h1>
                    <p class="summary">${escape(summary)}</p>
                </div>
            </div>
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
            <footer>
                <a href="#cover">← ${labels.index}</a>
                <b>${pageNumber(index)}</b>
                <a href="#${products[index + 1]?.id ?? 'contact'}">${products[index + 1] ? labels.next : labels.contact} →</a>
            </footer>
        </section>`;
}

function closing(labels) {
    return `
        <section class="page closing" id="contact">
            <header class="cover-header"><img class="logo" src="${darkLogo}" alt="Duman"></header>
            <div class="closing-art" aria-hidden="true"><img src="${products[2].image}" alt=""></div>
            <div class="closing-contact">
                <h2>${labels.enquiry}</h2>
                <p>${labels.terms}</p>
                <a href="mailto:${email}">${email}</a>
                <p class="address">${escape(company.address)}</p>
            </div>
            <footer><a href="#cover">← ${labels.index}</a><b>${pageNumber(products.length)}</b></footer>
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
        :root { ${colors} --logo-mask: url(${darkLogo}); }
        ${printStyles}
      </style>
    </head>
    <body>${cover(lang, labels)}${products.map((product, index) => productPage(product, index, lang, labels)).join('')}${closing(labels)}</body>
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
