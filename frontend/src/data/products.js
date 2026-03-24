const categories = [
  'Mobiles',
  'Laptops',
  'Audio',
  'Accessories',
  'Books',
  'Cameras',
  'Wearables',
  'Home Appliances',
  'Kitchen',
  'Fashion',
  'Travel',
  'Electronics'
]

const itemPrefixes = [
  'Ultra',
  'Pro',
  'Smart',
  'Air',
  'Prime',
  'Max',
  'Neo',
  'Plus',
  'Edge',
  'Vision'
]

const imagePool = [
  'https://images.unsplash.com/photo-1603898037225-1b47d4beeea3?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80'
]

function uuidv4() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function createBulkProducts(count) {
  return Array.from({ length: count }, (_, index) => {
    const id = uuidv4()
    const category = categories[index % categories.length]
    const prefix = itemPrefixes[index % itemPrefixes.length]
    const imageUrl = imagePool[index % imagePool.length]
    const priceBase = 899 + (index % 18) * 1250
    const price = priceBase + (Math.floor(index / 6) * 399)

    return {
      id,
      name: `${prefix} ${category} Item ${index + 1}`,
      category,
      description: `Reliable ${category.toLowerCase()} product with modern design and solid daily performance.`,
      price,
      imageUrl
    }
  })
}

export const FILE_PRODUCTS = createBulkProducts(160)

