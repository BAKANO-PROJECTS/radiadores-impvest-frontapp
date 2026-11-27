<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { clearPending } from '@/composables/usePayphone'
import { whatsappUrl } from '@/config/site'
import { orderService } from '@/services/order.service'
import { useCartStore } from '@/stores/cart'
import type { Order } from '@/types'
import { errorMessage, formatCents } from '@/utils/format'

const route = useRoute()
const cart = useCartStore()
const state = ref<'loading' | 'paid' | 'failed' | 'error'>('loading')
const order = ref<Order | null>(null)
const chatUrl = ref(whatsappUrl('Hola Impvest, tuve un problema al pagar mi pedido en la web.'))
const error = ref('')

// Payphone reversa el cobro si no se confirma en 5 minutos: se confirma apenas carga la página.
onMounted(async () => {
  const id = Number(route.query.id)
  const clientTransactionId = String(route.query.clientTransactionId ?? '')
  if (!id || !clientTransactionId) {
    state.value = 'error'
    error.value = 'No recibimos los datos del pago.'
    return
  }
  try {
    const res = await orderService.confirmPayment(id, clientTransactionId)
    order.value = res.order
    chatUrl.value = res.whatsappUrl
    state.value = res.paid ? 'paid' : 'failed'
    if (res.paid) {
      cart.clear()
      clearPending()
    }
  } catch (e) {
    state.value = 'error'
    error.value = errorMessage(e, 'No pudimos confirmar tu pago.')
  }
})
</script>

<template>
  <main class="pdp" style="min-height: 90dvh; color: #e7ecee" aria-live="polite">
    <template v-if="state === 'loading'">
      <p class="mono" style="color: #d27a2c">Payphone</p>
      <h1 style="font-size: clamp(2rem, 7vw, 4rem); font-weight: 800; line-height: 0.95">Confirmando tu pago…</h1>
      <p style="margin: 1rem 0">No cierres esta página.</p>
    </template>
    <template v-else-if="state === 'paid' && order">
      <p class="mono" style="color: #d27a2c">{{ order.code }}</p>
      <h1 style="font-size: clamp(2rem, 7vw, 4rem); font-weight: 800; line-height: 0.95">Pago aprobado. Gracias.</h1>
      <p style="margin: 1rem 0 1.5rem">
        Recibimos {{ formatCents(order.totalCents) }}. Te escribimos por WhatsApp para coordinar
        {{ order.delivery === 'retiro' ? 'el retiro' : 'el envío' }}.
      </p>
    </template>
    <template v-else>
      <p class="mono" style="color: #d27a2c">{{ order?.code ?? 'Pago' }}</p>
      <h1 style="font-size: clamp(2rem, 7vw, 4rem); font-weight: 800; line-height: 0.95">El pago no se completó.</h1>
      <p style="margin: 1rem 0 1.5rem">{{ error || 'No se hizo ningún cobro. Puedes intentar otra vez desde el carrito o pedir por WhatsApp.' }}</p>
    </template>
    <div v-if="state !== 'loading'" class="pdp__buy">
      <RouterLink to="/" class="cta-finder"><span>Volver a la tienda</span></RouterLink>
      <a class="ask-btn" :href="chatUrl" target="_blank" rel="noreferrer">
        <i class="fa-brands fa-whatsapp" aria-hidden="true" /> WhatsApp
      </a>
    </div>
  </main>
</template>
