<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { catalogService } from '@/services/catalog.service'
import type { Banner } from '@/types'
import { imageUrl } from '@/utils/media'

const items = ref<Banner[]>([])
const track = ref<HTMLElement | null>(null)
const current = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const go = (i: number) => {
  const el = track.value
  if (!el || !items.value.length) return
  const n = (i + items.value.length) % items.value.length
  current.value = n
  el.scrollTo({ left: el.clientWidth * n })
}
const onScroll = () => {
  const el = track.value
  if (el && el.clientWidth) current.value = Math.round(el.scrollLeft / el.clientWidth)
}
// Pasa solo cada 5 s (celu y compu); tocar una flecha o un punto reinicia la cuenta.
const restart = () => {
  clearInterval(timer)
  if (items.value.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(() => go(current.value + 1), 5000)
  }
}
const step = (i: number) => {
  go(i)
  restart()
}

onMounted(async () => {
  try {
    items.value = await catalogService.banners()
  } catch {
    items.value = []
  }
  restart()
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section v-if="items.length" class="banners" aria-roledescription="carousel" aria-label="Promociones y novedades">
    <div ref="track" class="banners__track" @scroll.passive="onScroll">
      <component
        :is="b.href ? 'a' : 'div'"
        v-for="(b, i) in items"
        :key="b.id"
        class="banners__slide"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${i + 1} de ${items.length}`"
        :href="b.href || undefined"
        :target="b.href?.startsWith('http') ? '_blank' : undefined"
        rel="noreferrer"
      >
        <img :src="imageUrl(b.image.url, 1600)" :alt="b.alt" width="1600" height="700" :loading="i === 0 ? 'eager' : 'lazy'" decoding="async" />
      </component>
    </div>
    <template v-if="items.length > 1">
      <button type="button" class="banners__arrow banners__arrow--prev" aria-label="Banner anterior" @click="step(current - 1)">
        <i class="fa-solid fa-chevron-left" aria-hidden="true" />
      </button>
      <button type="button" class="banners__arrow banners__arrow--next" aria-label="Banner siguiente" @click="step(current + 1)">
        <i class="fa-solid fa-chevron-right" aria-hidden="true" />
      </button>
      <div class="banners__dots">
        <button
          v-for="(b, i) in items"
          :key="b.id"
          type="button"
          :class="{ 'is-active': i === current }"
          :aria-current="i === current ? 'true' : undefined"
          :aria-label="`Ir al banner ${i + 1}`"
          @click="step(i)"
        />
      </div>
    </template>
  </section>
</template>

<style scoped lang="scss">
.banners {
  @include pad-x;
  position: relative;
  padding-top: 0.9rem;
  padding-bottom: 0.9rem;
  background: $night;

  &__track {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    border-radius: 1rem;

    @media (prefers-reduced-motion: no-preference) {
      scroll-behavior: smooth;
    }

    &::-webkit-scrollbar {
      display: none;
    }
  }

  &__slide {
    flex: 0 0 100%;
    scroll-snap-align: start;

    img {
      width: 100%;
      // Misma proporción que el banner (1600×700) en celu y compu: así no se recortan los costados.
      aspect-ratio: 16 / 7;
      object-fit: cover;
    }
  }

  &__arrow {
    @include flex(row, center, center);
    position: absolute;
    top: calc(50% - 0.6rem);
    width: 2.6rem;
    height: 2.6rem;
    border: 1px solid rgba($alu, 0.35);
    border-radius: 50%;
    background: rgba($night, 0.7);
    color: $alu;
    cursor: pointer;
    touch-action: manipulation;
    transform: translateY(-50%);
    transition: background 0.3s, border-color 0.3s;

    &:hover {
      background: $copper;
      border-color: $copper;
    }

    &:focus-visible {
      outline: 2px solid $copper;
      outline-offset: 2px;
    }

    // dentro del banner: el padding lateral de la sección + 1rem
    &--prev {
      left: calc(clamp(1.1rem, 4.5vw, 4.5rem) + 1rem);
    }

    &--next {
      right: calc(clamp(1.1rem, 4.5vw, 4.5rem) + 1rem);
    }

    // En celu se pasa con el dedo; las flechas tapan mucho banner.
    @include until('md') {
      display: none;
    }
  }

  // debajo del banner para no tapar su texto
  &__dots {
    @include flex(row, center, center, 0.4rem);
    margin-top: 0.3rem;

    button {
      width: 0.55rem;
      height: 0.55rem;
      padding: 0;
      // borde transparente: área de toque de ~24px sin agrandar el punto
      border: 0.5rem solid transparent;
      box-sizing: content-box;
      background-clip: padding-box;
      border-radius: 50%;
      background-color: rgba($alu, 0.5);
      cursor: pointer;
      transition: transform 0.3s $ease, background 0.3s;

      &:focus-visible {
        outline: 2px solid $copper;
      }

      &.is-active {
        background-color: $copper;
        transform: scale(1.3);
      }
    }
  }
}
</style>
