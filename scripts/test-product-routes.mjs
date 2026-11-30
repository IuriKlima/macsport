import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInThisContext } from 'node:vm';
import Papa from 'papaparse';
import ts from 'typescript';

// Load only the modules under test so the suite exercises the real route code without Firestore.
function loadModule(path, imports = {}) {
  const filename = fileURLToPath(new URL(path, import.meta.url));
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  const load = runInThisContext(`(function (exports, require) { ${outputText}\n})`, { filename });
  load(exports, (specifier) => {
    assert.ok(Object.hasOwn(imports, specifier), `Unexpected dependency ${specifier}`);
    return imports[specifier]();
  });
  return exports;
}

const collisions = [
  ['Banco Supino Declinado', 'banco-supino-declinado', 'LP-0210', '8aa93f32-911a-4344-863c-864e5877cd46', 'LG-0420', 'a484a795-092f-48c0-a83b-1d9464008922'],
  ['Banco Supino Inclinado', 'banco-supino-inclinado', 'LG-0425', 'd66ba723-fb45-469f-8384-a23b0c467389', 'LP-0220', 'fdac669f-b220-46ef-93d9-12f270120aaa'],
  ['Banco Supino Regulável 2 em 1', 'banco-supino-regulavel-2-em-1', 'LP-0230', 'c4540ea1-75ca-4755-b62e-464317cb03b6', 'LG-0430', 'daa7b9ea-d64c-4d55-9912-379078ff05cb'],
  ['Banco Supino Reto', 'banco-supino-reto', 'LP-0240', '4d64faa3-f294-48b8-bc25-e7e100eb7613', 'LG-0435', '51d3509e-9d59-4e3e-b3ae-0e37b4a99212'],
];

const collisionProducts = collisions.flatMap(([nome, , firstSku, firstId, secondSku, secondId]) => [
  { nome, linha: 'Peso Livre', id: firstId, codigo: firstSku, sku: firstSku },
  { nome, linha: 'Peso Livre', id: secondId, codigo: secondSku, sku: secondSku },
]);

function setup(documents) {
  const paths = () => loadModule('../src/lib/product-paths.ts');
  let reads = 0;
  const products = () => loadModule('../src/lib/products.ts', {
    './firebase': () => ({ db: {} }),
    './product-paths': paths,
    'firebase/firestore': () => ({
      collection: (_db, name) => name,
      query: (collection) => collection,
      getDocs: async (collection) => {
        assert.equal(collection, 'produtos');
        reads++;
        return { docs: documents.map(({ id, ...data }) => ({ id, data: () => data })) };
      },
    }),
  });
  const sitemap = () => loadModule('../src/app/sitemap.ts', {
    '../lib/products': products,
    '../lib/product-paths': paths,
  });
  return { paths, products, sitemap, getReads: () => reads };
}

test('keeps the published collision owners and resolves every SKU variant', async () => {
  const { paths, products } = setup([...collisionProducts].reverse());
  const { getProductPath, getResellerProductPath } = paths();
  const { getProductBySlugAndLinha } = products();

  for (const [, slug, firstSku, firstId, secondSku, secondId] of collisions) {
    const first = await getProductBySlugAndLinha('peso-livre', slug);
    const secondSlug = `${slug}-${secondSku.toLowerCase()}`;
    const second = await getProductBySlugAndLinha('peso-livre', secondSlug);
    const firstAlias = await getProductBySlugAndLinha('peso-livre', `${slug}-${firstSku.toLowerCase()}`);

    assert.equal(first?.id, firstId);
    assert.equal(second?.id, secondId);
    assert.equal(firstAlias?.id, firstId);
    assert.equal(getProductPath(first), `/produto/peso-livre/${slug}`);
    assert.equal(getProductPath(second), `/produto/peso-livre/${secondSlug}`);
    assert.equal(getResellerProductPath('revenda-teste', second), `/revenda/revenda-teste/produto/peso-livre/${secondSlug}`);
  }
});

test('reserves existing name paths and uses code or ID when a product SKU cannot distinguish it', async () => {
  const documents = [
    { id: 'a', nome: 'Banco', linha: 'Evo', sku: 'N/A' },
    { id: 'b', nome: 'Banco', linha: 'Evo', codigo: 'EV-10' },
    { id: 'c', nome: 'Banco', linha: 'Evo', sku: 'EV-10' },
    { id: 'd', nome: 'Banco EV-10', linha: 'Evo' },
    { id: 'e', title: 'Banco', linha: 'Evo' },
    { id: 'f', nome: 'Banco', linha: 'Sigma', sku: 'SG-10' },
    { id: 'g', nome: 'Banco escondido', linha: 'Evo', oculto: 'TRUE' },
  ];
  const { paths, products } = setup(documents);
  const { getProductPath } = paths();
  const { getProducts, getProductBySlugAndLinha } = products();
  const catalog = await getProducts();

  assert.equal(catalog.length, 6);
  assert.equal(new Set(catalog.map(getProductPath)).size, 6);
  assert.equal((await getProductBySlugAndLinha('evo', 'banco-ev-10'))?.id, 'd');
  assert.equal((await getProductBySlugAndLinha('sigma', 'banco-sg-10'))?.id, 'f');
  assert.equal(await getProductBySlugAndLinha('evo', 'banco-escondido'), null);
  assert.equal(await getProductBySlugAndLinha('sigma', 'banco-inexistente'), null);

  for (const product of catalog) {
    const [, , line, slug] = getProductPath(product).split('/');
    assert.equal((await getProductBySlugAndLinha(line, slug))?.id, product.id);
  }
});

test('only reads public products in the sitemap handler and returns canonical locations', async () => {
  const { sitemap, getReads } = setup([
    ...collisionProducts,
    { id: 'hidden', nome: 'Equipamento oculto', oculto: true },
  ]);
  const route = sitemap();
  assert.equal(getReads(), 0);
  assert.equal(route.dynamic, 'force-dynamic');

  const entries = await route.default();
  const urls = new Set(entries.map(({ url }) => url));
  assert.equal(getReads(), 1);
  assert.equal(urls.size, 16);
  assert.ok(urls.has('https://macsport.com.br/equipamentos'));
  for (const [, slug, firstSku, , secondSku] of collisions) {
    const legacy = `https://macsport.com.br/produto/peso-livre/${slug}`;
    assert.ok(urls.has(legacy));
    assert.ok(urls.has(`${legacy}-${secondSku.toLowerCase()}`));
    assert.ok(!urls.has(`${legacy}-${firstSku.toLowerCase()}`));
  }
});

test('builds distinct metadata for the products sharing a name and line', async () => {
  const { paths, products } = setup(collisionProducts);
  const { getProductMetadata } = loadModule('../src/lib/product-metadata.ts', {
    './product-paths': paths,
  });
  const { getProductBySlugAndLinha } = products();
  const first = await getProductBySlugAndLinha('peso-livre', 'banco-supino-declinado-lp-0210');
  const second = await getProductBySlugAndLinha('peso-livre', 'banco-supino-declinado-lg-0420');
  const firstMetadata = getProductMetadata({
    ...first,
    resumo_catalogo: '  <p> Apoio estável para treinar peitoral. </p> ',
    imagem_url: 'https://i.ibb.co/fixture/banco.webp',
  });
  const secondMetadata = getProductMetadata(second);

  assert.match(firstMetadata.title, /Banco Supino Declinado.*LP-0210/);
  assert.match(secondMetadata.title, /Banco Supino Declinado.*LG-0420/);
  assert.equal(firstMetadata.description, 'Apoio estável para treinar peitoral.');
  assert.match(secondMetadata.description, /Banco Supino Declinado.*LG-0420/);
  assert.equal(firstMetadata.alternates.canonical, '/produto/peso-livre/banco-supino-declinado');
  assert.equal(secondMetadata.alternates.canonical, '/produto/peso-livre/banco-supino-declinado-lg-0420');
  assert.equal(firstMetadata.openGraph.url, firstMetadata.alternates.canonical);
  assert.equal(firstMetadata.openGraph.images[0].url, 'https://i.ibb.co/fixture/banco.webp');
});

const catalogCsv = process.env.MACSPORT_TEST_CATALOG_CSV
  || new URL('../../exports/equipamentos-macsport.csv', import.meta.url);

test('maps every equipment row in the original public export to a unique sitemap URL', {
  skip: existsSync(catalogCsv) ? false : 'Public catalog CSV is unavailable',
}, async () => {
  const csv = Papa.parse(readFileSync(catalogCsv, 'utf8'), { header: true, skipEmptyLines: true });
  assert.deepEqual(csv.errors, []);
  const documents = csv.data.map(({ id_origem: id, nome, linha, codigo, sku }) => ({ id, nome, linha, codigo, sku }));
  const { sitemap, products } = setup(documents);
  const { getProductBySlugAndLinha } = products();
  const entries = await sitemap().default();
  const urls = entries.map(({ url }) => new URL(url));
  const productUrls = urls.filter(({ pathname }) => pathname.startsWith('/produto/'));

  assert.equal(productUrls.length, documents.length);
  assert.equal(new Set(urls.map(({ href }) => href)).size, documents.length + 8);

  const resolvedIds = new Set();
  for (const { pathname } of productUrls) {
    const [, , line, slug] = pathname.split('/');
    const product = await getProductBySlugAndLinha(line, slug);
    assert.ok(product, `Expected a product at ${pathname}`);
    resolvedIds.add(product.id);
  }
  assert.deepEqual(resolvedIds, new Set(documents.map(({ id }) => id)));
});
