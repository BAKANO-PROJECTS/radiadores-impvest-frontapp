import APIBase from './httpBase'
import type { Banner, Facets, LineOverride, Paginated, Product, Promo, Review } from '@/types'

export interface ProductQuery {
  q?: string
  segment?: string
  brand?: string
  category?: string
  featured?: boolean
  sale?: boolean
  page?: number
  limit?: number
}

class CatalogService extends APIBase {
  async list(query: ProductQuery = {}) {
    const params = { ...query, featured: query.featured ? 1 : undefined, sale: query.sale ? 1 : undefined }
    return (await this.get<Paginated<Product>>('products', params)).data
  }

  async facets() {
    return (await this.get<Facets>('products/facets')).data
  }

  async banners() {
    return (await this.get<Banner[]>('banners')).data
  }

  async reviews() {
    return (await this.get<Review[]>('content/reviews')).data
  }

  async lines() {
    return (await this.get<LineOverride[]>('content/lines')).data
  }

  async promos() {
    return (await this.get<Promo[]>('content/promos')).data
  }

  async bySlug(slug: string) {
    return (await this.get<Product>(`products/${encodeURIComponent(slug)}`)).data
  }
}

export const catalogService = new CatalogService()
