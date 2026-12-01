<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { CATEGORIES, categoryLabel } from '@/config/site'
import { internalService } from '@/services/internal.service'
import { useUserStore } from '@/stores/user'
import type { Product } from '@/types'
import { errorMessage, formatCents } from '@/utils/format'
import { imageUrl } from '@/utils/media'

// Plataforma interna: el buscador de la tienda, pero con medidas, notas y fotos privadas.
const user = useUserStore()
const router = useRouter()
const q = ref('')
const category = ref('')
const items = ref<Product[]>([])
const total = ref(0)
const page = ref(1)
const pages = ref(1)
const loading = ref(false)
const error = ref('')
const zoom = ref<string | null>(null)

async function load(reset = true) {
  loading.value = true
  error.value = ''
  try {
    const next = reset ? 1 : page.value + 1
    const res = await internalService.list({ q: q.value || undefined, category: category.value || undefined, page: next })
    items.value = reset ? res.items : [...items.value, ...res.items]
    total.value = res.total
    page.value = res.page
    pages.value = res.pages
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}

let timer: ReturnType<typeof setTimeout> | undefined
watch(q, () => {
  clearTimeout(timer)
  timer = setTimeout(load, 300)
})
watch(category, () => load())
onMounted(() => load())

const logout = () => {
  user.clear()
  router.replace('/admin/login?next=/interno')
}
const photos = (p: Product) => [...p.images, ...(p.internalImages ?? [])]
</script>

<template>
  <div class="admin">
    <header class="admin__top">
      <span class="admin__brand"><img src="/img/brand/mark.webp" alt="" />Impvest interno</span>
      <span class="internal__who">{{ user.user?.name || user.user?.email }}</span>
      <button type="button" class="admin__logout" @click="logout">Salir</button>
    </header>
    <main class="admin__main">
      <div class="a-filters internal__search">
        <label class="sr-only" for="in-q">Buscar producto</label>
        <input id="in-q" v-model="q" type="search" placeholder="Marca, modelo o código: JAC Sunray, RD-KI-029…" autocomplete="off" enterkeyhint="search" />
        <label class="sr-only" for="in-cat">Categoría</label>
        <select id="in-cat" v-model="category">
          <option value="">Todas las categorías</option>
          <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ c.label }}</option>
        </select>
      </div>
      <p class="a-hint" aria-live="polite">{{ loading ? 'Buscando…' : `${total} productos` }}</p>
      <p v-if="error" class="checkout__error" role="alert">{{ error }}</p>

      <ul class="a-list">
        <li v-for="p in items" :key="p.id" class="a-card internal__item">
          <div class="internal__photos">
            <button v-for="img in photos(p)" :key="img.url" type="button" :aria-label="`Ampliar foto de ${p.name}`" @click="zoom = img.url">
              <img :src="imageUrl(img.url, 240)" alt="" loading="lazy" />
            </button>
          </div>
          <div class="internal__info">
            <small class="mono">{{ p.code }} · {{ categoryLabel(p.category) }}</small>
            <strong>{{ p.name }}</strong>
            <span class="internal__price">
              {{ formatCents(p.priceCents) }}
              <s v-if="p.compareAtCents > p.priceCents">{{ formatCents(p.compareAtCents) }}</s>
              <span class="a-badge" :class="p.inStock ? 'a-badge--on' : 'a-badge--off'">{{ p.inStock ? 'En stock' : 'Bajo pedido' }}</span>
              <span v-if="!p.isActive" class="a-badge a-badge--off">Solo interno</span>
            </span>
            <p v-if="p.internalNotes" class="internal__notes"><b>Solo equipo:</b> {{ p.internalNotes }}</p>
            <p v-if="p.compatibility.length"><b>Compatible:</b> {{ p.compatibility.join(', ') }}</p>
            <p v-if="p.description">{{ p.description }}</p>
          </div>
        </li>
      </ul>
      <button v-if="page < pages" type="button" class="a-btn a-btn--ghost" style="margin-top: 1rem" :disabled="loading" @click="load(false)">Cargar más</button>
    </main>

    <div v-if="zoom" class="internal__zoom" role="dialog" aria-modal="true" aria-label="Foto ampliada" @click="zoom = null" @keydown.esc="zoom = null">
      <img :src="imageUrl(zoom, 1400)" alt="" />
      <button type="button" class="a-btn" autofocus @click="zoom = null">Cerrar</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.internal {
  &__who {
    flex: 1 1 auto;
    overflow: hidden;
    font-size: 0.85rem;
    color: $mist;
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__search {
    input {
      flex: 1 1 16rem;
    }
  }

  &__item {
    @include flex(column, stretch, flex-start, 1rem);

    @include from('md') {
      flex-direction: row;
    }
  }

  &__photos {
    @include flex(row, flex-start, flex-start, 0.4rem);
    flex: 0 0 auto;
    flex-wrap: wrap;
    max-width: 16rem;

    button {
      padding: 0;
      border: 1px solid $alu-2;
      border-radius: 0.5rem;
      background: #fff;
      cursor: zoom-in;
    }

    img {
      display: block;
      width: 7.4rem;
      height: 5.6rem;
      object-fit: contain;
    }
  }

  &__info {
    @include flex(column, flex-start, flex-start, 0.35rem);
    flex: 1 1 0;
    min-width: 0;

    strong {
      font-size: 1.1rem;
    }
  }

  &__price {
    @include flex(row, center, flex-start, 0.6rem);
    @include mono(1.05rem);
    font-weight: 700;

    s {
      font-size: 0.85rem;
      color: $ink-2;
    }
  }

  &__notes {
    width: 100%;
    padding: 0.7rem 0.9rem;
    border-left: 3px solid $copper;
    border-radius: 0.4rem;
    background: $alu;
    white-space: pre-line;
  }

  &__zoom {
    @include flex(column, center, center, 1rem);
    position: fixed;
    inset: 0;
    z-index: 50;
    padding: 1rem;
    background: rgba($night, 0.92);

    img {
      max-width: 100%;
      max-height: 80dvh;
      object-fit: contain;
    }
  }
}
</style>
