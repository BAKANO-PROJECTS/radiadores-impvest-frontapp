<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { PRODUCT_LINES } from '@/config/site'
import { useCatalog } from '@/composables/useCatalog'
import { catalogService } from '@/services/catalog.service'
import { imageUrl } from '@/utils/media'

const { pickCategory } = useCatalog()
const lines = ref(PRODUCT_LINES)

// Lo que Jean Carlo cambia en /admin/productos-inicio pisa la foto o el texto por defecto.
onMounted(async () => {
  try {
    const saved = await catalogService.lines()
    lines.value = PRODUCT_LINES.map((l) => {
      const o = saved.find((s) => s.category === l.category)
      return o ? { ...l, title: o.title || l.title, text: o.text || l.text, img: o.image ? imageUrl(o.image.url, 800) : l.img } : l
    })
  } catch {
    /* sin conexión: quedan las fotos por defecto */
  }
})
</script>

<template>
  <section id="productos" class="lines" aria-labelledby="lines-title">
    <h2 id="lines-title" class="lines__title">Autopartes 100% confiables</h2>
    <p class="lines__sub">Elige un producto y te llevamos a nuestra tienda con ese filtro puesto.</p>
    <div class="lines__row">
      <a v-for="l in lines" :key="l.category" href="#tienda" class="line" @click.prevent="pickCategory(l.category)">
        <span class="line__media"><img :src="l.img" alt="" width="800" height="600" loading="lazy" decoding="async" /></span>
        <strong>{{ l.title }}</strong>
        <span class="line__text">{{ l.text }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped lang="scss">
.lines {
  @include pad-x;
  padding-top: 4rem;
  padding-bottom: 4rem;
  background: $night;
  color: $alu;
  scroll-margin-top: calc(#{$header-h} + 1rem);

  &__title {
    @include display(clamp(1.8rem, 5vw, 3.2rem));
  }

  &__sub {
    margin: 0.6rem 0 1.8rem;
    color: $mist;
  }

  &__row {
    @include flex-cards(150px, 0.8rem);

    > * {
      max-width: calc(50% - 0.4rem);
    }

    @include from('md') {
      > * {
        flex-basis: 200px;
        max-width: calc(33.333% - 0.54rem);
      }
    }

    @include from('xl') {
      > * {
        max-width: calc(25% - 0.6rem);
      }
    }
  }
}

.line {
  @include flex(column, stretch, flex-start, 0.3rem);
  @include tab-corners(1.2rem);
  padding: 0.6rem 0.6rem 1rem;
  overflow: hidden;
  background: linear-gradient(160deg, $night-3, $night-2);
  transition: transform 0.4s $ease;

  &:hover {
    transform: translateY(-5px);
  }

  // Fotos 800×600 recortadas sobre fondo naranja con marca de agua (pedido del cliente, 24 nov).
  &__media {
    @include flex(row, center, center);
    aspect-ratio: 4 / 3;
    margin-bottom: 0.5rem;
    overflow: hidden; // sin esto una foto vertical estira el recuadro
    border-radius: 0.8rem;
    background: $copper;

    img {
      width: 100%;
      height: 100%;
      min-height: 0;
      object-fit: cover;
      transition: transform 0.6s $ease;
    }
  }

  &:hover &__media img {
    transform: scale(1.05);
  }

  strong {
    padding: 0 0.4rem;
    font-size: clamp(1rem, 2vw, 1.25rem);
    font-weight: 800;
    font-stretch: 112%;
    line-height: 1.05;
    text-wrap: balance;
  }

  &__text {
    padding: 0 0.4rem;
    font-size: 0.82rem;
    color: $mist;
  }
}
</style>
