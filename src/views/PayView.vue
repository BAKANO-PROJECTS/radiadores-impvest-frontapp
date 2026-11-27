<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { BRANCHES } from '@/config/site'
import { loadPending, PAY_TTL_MS, renderPayphone, savePending, type PendingPayment } from '@/composables/usePayphone'
import { orderService } from '@/services/order.service'
import { useCartStore } from '@/stores/cart'
import { errorMessage, formatCents } from '@/utils/format'
import { imageUrl } from '@/utils/media'

const cart = useCartStore()
const pending = ref<PendingPayment | null>(loadPending())
const now = ref(Date.now())
const error = ref('')
const busy = ref(false)
let timer = 0

const left = computed(() => (pending.value ? Math.max(0, pending.value.savedAt + PAY_TTL_MS - now.value) : 0))
const expired = computed(() => !!pending.value && left.value === 0)
const clock = computed(() => {
  const s = Math.ceil(left.value / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
})
const deliveryText = computed(() => {
  const o = pending.value?.order
  if (!o) return ''
  if (o.delivery === 'retiro') return `Retiro en ${BRANCHES.find((b) => b.id === o.branch)?.name ?? 'sucursal'}`
  return `Envío a ${o.customer.city}${o.customer.address ? `, ${o.customer.address}` : ''}`
})

async function mountBox() {
  if (!pending.value || expired.value) return
  error.value = ''
  await nextTick()
  const box = document.getElementById('pp-button')
  if (box) box.innerHTML = ''
  try {
    await renderPayphone(pending.value.payphone, 'pp-button')
  } catch (e) {
    error.value = errorMessage(e, 'No pudimos cargar el formulario de pago.')
  }
}

// La Cajita venció: se crea otro pedido con los mismos datos (Payphone exige un clientTransactionId nuevo).
async function regenerate() {
  const o = pending.value?.order
  if (!o || busy.value) return
  busy.value = true
  try {
    const res = await orderService.create({
      items: o.items.map((i) => ({ code: i.code, qty: i.qty })),
      customer: o.customer,
      delivery: o.delivery,
      branch: o.branch || undefined,
      notes: o.notes || undefined,
      channel: 'payphone',
    })
    if (!res.payphone) throw new Error('El pago en línea no está disponible ahora.')
    savePending({ order: res.order, whatsappUrl: res.whatsappUrl, payphone: res.payphone })
    pending.value = loadPending()
    now.value = Date.now()
    await mountBox()
  } catch (e) {
    error.value = errorMessage(e, 'No pudimos generar un nuevo formulario.')
  } finally {
    busy.value = false
  }
}

onMounted(() => {
  timer = window.setInterval(() => (now.value = Date.now()), 1000)
  mountBox()
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <main class="pay">
    <nav class="pay__crumbs" aria-label="Ruta">
      <RouterLink to="/">Tienda</RouterLink><span aria-hidden="true">/</span>
      <button type="button" @click="cart.open = true">Carrito</button><span aria-hidden="true">/</span>
      <span aria-current="page">Pago</span>
    </nav>

    <header class="pay__head">
      <p class="pay__eyebrow">Paso final · Pago con tarjeta</p>
      <h1>Paga tu pedido</h1>
      <p>Crédito o débito. El cobro lo procesa Payphone: nosotros nunca vemos los datos de tu tarjeta.</p>
    </header>

    <section v-if="!pending" class="pay__card pay__empty">
      <h2>No hay un pago en curso</h2>
      <p>Arma tu pedido en el carrito y toca “Pagar con tarjeta”.</p>
      <button type="button" class="checkout-btn" @click="cart.open = true">
        <span class="checkout-btn__label">Ver carrito</span>
      </button>
    </section>

    <div v-else class="pay__layout">
      <section class="pay__card pay__box" aria-labelledby="pay-box-title">
        <div class="pay__box-head">
          <h2 id="pay-box-title">Datos de la tarjeta</h2>
          <span v-if="!expired" class="pay__timer" :class="{ 'is-low': left < 120000 }">
            <i class="fa-regular fa-clock" aria-hidden="true" /> Vence en {{ clock }}
          </span>
        </div>
        <p v-if="error" class="checkout__error" role="alert">{{ error }}</p>
        <div v-if="expired" class="pay__expired">
          <p>El formulario venció por seguridad. No se hizo ningún cobro.</p>
          <button type="button" class="checkout-btn" :disabled="busy" @click="regenerate">
            <span class="checkout-btn__label">{{ busy ? 'Generando…' : 'Generar un formulario nuevo' }}</span>
          </button>
        </div>
        <div v-show="!expired" id="pp-button" class="pay__frame" />
      </section>

      <aside class="pay__card pay__summary" aria-labelledby="pay-sum-title">
        <div class="pay__summary-head">
          <h2 id="pay-sum-title">Tu pedido</h2>
          <span class="pay__code">{{ pending.order.code }}</span>
        </div>
        <ul class="pay__items">
          <li v-for="i in pending.order.items" :key="i.code">
            <img :src="imageUrl(i.image, 200)" :alt="i.name" width="88" height="58" loading="lazy" />
            <div>
              <strong>{{ i.name }}</strong>
              <span class="mono">{{ i.code }} · {{ i.qty }} × {{ formatCents(i.priceCents) }}</span>
            </div>
            <span class="pay__line-total">{{ formatCents(i.priceCents * i.qty) }}</span>
          </li>
        </ul>
        <dl class="pay__facts">
          <div><dt>A nombre de</dt><dd>{{ pending.order.customer.name }}</dd></div>
          <div><dt>Entrega</dt><dd>{{ deliveryText }}</dd></div>
        </dl>
        <div class="pay__total">
          <span>Total a pagar</span>
          <strong>{{ formatCents(pending.order.totalCents) }}</strong>
        </div>
        <div class="pay__alts">
          <button type="button" class="pay__link" @click="cart.open = true">Cambiar productos o datos</button>
          <a class="pay__link" :href="pending.whatsappUrl" target="_blank" rel="noreferrer">
            <i class="fa-brands fa-whatsapp" aria-hidden="true" /> Prefiero coordinar el pago por WhatsApp
          </a>
        </div>
      </aside>
    </div>

    <ul class="pay__trust">
      <li><i class="fa-solid fa-lock" aria-hidden="true" /> Pago cifrado por Payphone</li>
      <li><i class="fa-regular fa-credit-card" aria-hidden="true" /> Tarjetas de crédito y débito</li>
      <li><i class="fa-solid fa-truck-fast" aria-hidden="true" /> Entrega el mismo día o en 24 horas</li>
    </ul>
  </main>
</template>
