export const CATEGORIES = [
  {
    id: 'beauty-skincare',
    name: 'Beauty & Skincare',
    slug: 'beauty-skincare',
    path: '/category/beauty-skincare',
    description:
      'Barrier-first routines, dermatologist-backed ingredients, and luminous daily skincare rituals.',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'haircare',
    name: 'Haircare',
    slug: 'haircare',
    path: '/category/haircare',
    description:
      'Scalp wellness, glossy hydration masks, and effortless styling for healthy, resilient hair.',
    image:
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'makeup',
    name: 'Makeup & Cosmetics',
    slug: 'makeup',
    path: '/category/makeup',
    description:
      'Soft-focus complexions, timeless lip shades, and modern editorial techniques for everyday wear.',
    image:
      'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'fashion',
    name: 'Fashion & Style',
    slug: 'fashion',
    path: '/category/fashion',
    description:
      'Capsule wardrobes, elevated neutrals, and seasonal silhouettes crafted with quiet luxury.',
    image:
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'self-care',
    name: 'Self Care',
    slug: 'self-care',
    path: '/category/self-care',
    description:
      'Slow evening baths, mindful journaling, and restorative rituals that bring calm to busy days.',
    image:
      'https://images.unsplash.com/photo-1526045478516-99145907023c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'lifestyle-wellness',
    name: 'Lifestyle & Wellness',
    slug: 'lifestyle-wellness',
    path: '/category/lifestyle-wellness',
    description:
      'Nourishing mornings, aesthetic home corners, and balanced habits for radiant living.',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  },
];

export function getCategoryBySlug(slug, list = CATEGORIES) {
  return list.find((cat) => cat.slug === slug);
}

export function mergeWithDbCategories(dbCategories = []) {
  const bySlug = new Map(CATEGORIES.map((c) => [c.slug, { ...c }]));
  for (const dbCat of dbCategories) {
    const existing = bySlug.get(dbCat.slug);
    bySlug.set(dbCat.slug, {
      id: dbCat._id || dbCat.id || dbCat.slug,
      name: dbCat.name,
      slug: dbCat.slug,
      path: `/category/${dbCat.slug}`,
      description: dbCat.description || existing?.description || '',
      image: dbCat.image || existing?.image || '/images/fallback-editorial.svg',
    });
  }
  return Array.from(bySlug.values());
}
