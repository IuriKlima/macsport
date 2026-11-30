import { db } from './firebase';
import { collection, getDocs, query } from 'firebase/firestore';
import { assignProductSlugs, findProductByPath, generateProductSlug, slugify } from './product-paths';

export { generateProductSlug, slugify } from './product-paths';

// Cache simples em memória para evitar chamadas repetidas ao Firestore
let cachedProducts: any[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 60 * 1000; // 1 minuto

export async function getProducts() {
  const now = Date.now();
  
  // Retorna cache se válido
  if (cachedProducts && (now - cacheTimestamp) < CACHE_DURATION) {
    return cachedProducts;
  }

  try {
    const q = query(collection(db, 'produtos'));
    const querySnapshot = await getDocs(q);
    const visibleProducts = querySnapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id,
    })).filter((p: any) => p.oculto !== true && String(p.oculto).toLowerCase() !== 'true');
    const data = assignProductSlugs(visibleProducts);
    
    // Atualiza cache
    cachedProducts = data;
    cacheTimestamp = now;
    
    return data;
  } catch (error) {
    console.error('Error fetching products:', error);
    return cachedProducts || [];
  }
}

let cachedCategories: any[] | null = null;
let categoriesCacheTimestamp = 0;

export async function getCategories() {
  const now = Date.now();
  
  if (cachedCategories && (now - categoriesCacheTimestamp) < CACHE_DURATION) {
    return cachedCategories;
  }

  try {
    const querySnapshot = await getDocs(collection(db, 'categorias'));
    const data = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    cachedCategories = data;
    categoriesCacheTimestamp = now;
    
    return data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return cachedCategories || [];
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const products = await getProducts();
    return products.find((p) => p.canonicalSlug === slug)
      || products.find((p) => generateProductSlug(p) === slug || slugify(p.title || p.nome) === slug)
      || null;
  } catch (error) {
    console.error('Error finding product:', error);
    return null;
  }
}

export async function getProductBySlugAndLinha(linhaSlug: string, produtoSlug: string) {
  try {
    const products = await getProducts();
    return findProductByPath(products, linhaSlug, produtoSlug);
  } catch (error) {
    console.error('Error finding product by linha:', error);
    return null;
  }
}
