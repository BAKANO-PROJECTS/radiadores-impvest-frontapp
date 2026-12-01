import APIBase from './httpBase'
import { shrinkImage } from '@/utils/media'
import type { AdminStats, Banner, LineOverride, Order, OrderStatus, Paginated, Product, ProductImage, Promo, Review, StaffUser } from '@/types'

type ContentMap = { reviews: Review; promos: Promo; lines: LineOverride }

export type ProductInput = Partial<Omit<Product, 'id' | 'slug' | 'createdAt' | 'updatedAt'>>

class AdminService extends APIBase {
  async stats() {
    return (await this.get<AdminStats>('admin/stats')).data
  }

  async products(params: Record<string, unknown>) {
    return (await this.get<Paginated<Product>>('admin/products', params)).data
  }

  async product(id: string) {
    return (await this.get<Product>(`admin/products/${id}`)).data
  }

  async createProduct(input: ProductInput) {
    return (await this.post<Product>('admin/products', input)).data
  }

  async updateProduct(id: string, input: ProductInput) {
    return (await this.put<Product>(`admin/products/${id}`, input)).data
  }

  async removeProduct(id: string) {
    await this.del(`admin/products/${id}`)
  }

  async upload(file: File) {
    const form = new FormData()
    form.append('image', await shrinkImage(file))
    return (await this.post<ProductImage>('admin/uploads', form)).data
  }

  async saveBanners(items: Pick<Banner, 'image' | 'href' | 'alt'>[]) {
    return (await this.put<Banner[]>('admin/banners', { items })).data
  }

  async content<K extends keyof ContentMap>(key: K) {
    return (await this.get<ContentMap[K][]>(`admin/content/${key}`)).data
  }

  async saveContent<K extends keyof ContentMap>(key: K, items: ContentMap[K][]) {
    return (await this.put<ContentMap[K][]>(`admin/content/${key}`, { items })).data
  }

  async staff() {
    return (await this.get<StaffUser[]>('admin/users')).data
  }

  async createStaff(input: { email: string; name: string; password: string }) {
    return (await this.post<StaffUser>('admin/users', input)).data
  }

  async updateStaff(id: string, input: { name?: string; isActive?: boolean; password?: string }) {
    return (await this.patch<StaffUser>(`admin/users/${id}`, input)).data
  }

  async orders(params: Record<string, unknown>) {
    return (await this.get<Paginated<Order>>('admin/orders', params)).data
  }

  async setOrderStatus(id: string, status: OrderStatus) {
    return (await this.patch<Order>(`admin/orders/${id}/status`, { status })).data
  }
}

export const adminService = new AdminService()
