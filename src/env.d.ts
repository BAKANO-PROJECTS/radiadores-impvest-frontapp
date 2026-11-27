/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_SITE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Cajita de Pagos de Payphone (script del CDN, se carga en usePayphone).
declare class PPaymentButtonBox {
  constructor(config: Record<string, unknown>)
  render(containerId: string): void
}
