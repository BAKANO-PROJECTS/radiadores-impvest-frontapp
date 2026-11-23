import APIBase from './httpBase'
import type { Paginated, Product } from '@/types'

/** Plataforma interna del equipo: mismos productos con medidas y fotos privadas. */
class InternalService extends APIBase {
  async list(params: { q?: string; category?: string; page?: number }) {
    return (await this.get<Paginated<Product>>('internal/products', { ...params, limit: 30 })).data
  }
}

export const internalService = new InternalService()
