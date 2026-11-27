import type { PayphoneBoxConfig } from '@/types'

const CDN = 'https://cdn.payphonetodoesposible.com/box/v2.0/payphone-payment-box'
let loading: Promise<void> | null = null

// Se carga solo cuando alguien elige pagar con tarjeta; el resto de la tienda no lo descarga.
function load(): Promise<void> {
  if (loading) return loading
  loading = new Promise<void>((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = `${CDN}.css`
    document.head.append(css)
    const js = document.createElement('script')
    js.type = 'module'
    js.src = `${CDN}.js`
    js.onload = () => resolve()
    js.onerror = () => {
      loading = null
      js.remove()
      reject(new Error('No pudimos cargar el formulario de pago. Revisa tu conexión e intenta de nuevo.'))
    }
    document.head.append(js)
  })
  return loading
}

/** Monta la Cajita de Pagos dentro de <div id="{containerId}">. */
export async function renderPayphone(config: PayphoneBoxConfig, containerId: string) {
  await load()
  new PPaymentButtonBox({ ...config, lang: 'es', defaultMethod: 'card', timeZone: -5 }).render(containerId)
}
