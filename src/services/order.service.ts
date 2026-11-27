import APIBase from './httpBase'
import type { Order, OrderCustomer, PayphoneBoxConfig } from '@/types'

export interface NewOrder {
  items: { code: string; qty: number }[]
  customer: OrderCustomer
  delivery: 'envio' | 'retiro'
  branch?: string
  notes?: string
  channel?: 'whatsapp' | 'payphone'
}

class OrderService extends APIBase {
  async create(order: NewOrder) {
    return (await this.post<{ order: Order; whatsappUrl: string; payphone?: PayphoneBoxConfig }>('orders', order)).data
  }

  async confirmPayment(id: number, clientTransactionId: string) {
    return (await this.post<{ order: Order; whatsappUrl: string; paid: boolean }>('orders/confirm', { id, clientTransactionId })).data
  }
}

export const orderService = new OrderService()
