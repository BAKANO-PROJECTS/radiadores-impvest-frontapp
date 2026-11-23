<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import type { Promo } from '@/types'
import { errorMessage } from '@/utils/format'
import { imageUrl } from '@/utils/media'

const toast = useToastStore()
const items = ref<Promo[]>([])
const loading = ref(true)
const saving = ref(false)
const uploading = ref(-1)

onMounted(async () => {
  try {
    items.value = await adminService.content('promos')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    loading.value = false
  }
})

const add = () => items.value.push({ title: '', badge: '', image: null, href: '', visible: true })

async function upload(i: number, files: FileList | null) {
  if (!files?.length) return
  uploading.value = i
  try {
    items.value[i].image = await adminService.upload(files[0])
  } catch (e) {
    toast.show(errorMessage(e, 'No se pudo subir la imagen'), 'error')
  } finally {
    uploading.value = -1
  }
}

function move(i: number, dir: -1 | 1) {
  const j = i + dir
  if (j < 0 || j >= items.value.length) return
  ;[items.value[i], items.value[j]] = [items.value[j], items.value[i]]
}

async function save() {
  saving.value = true
  try {
    items.value = await adminService.saveContent('promos', items.value)
    toast.show('Ofertas guardadas')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="admin__title">
    <h1>Ofertas por temporada</h1>
    <button type="button" class="a-btn" :disabled="saving || loading || uploading >= 0" @click="save">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button>
  </div>
  <p class="a-hint">
    Tarjetas como "15% en radiadores solo en diciembre". Al tocarlas llevan al enlace que pongas (un producto, la tienda o WhatsApp).
    Van antes de los productos con precio tachado. Foto recomendada 800×600 px.
  </p>
  <p v-if="loading">Cargando…</p>
  <ul v-else class="a-list">
    <li v-for="(p, i) in items" :key="i" class="a-row a-row--banner">
      <label class="uploader__drop">
        <img v-if="p.image" :src="imageUrl(p.image.url, 400)" alt="" />
        <template v-else>
          <i class="fa-solid" :class="uploading === i ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'" aria-hidden="true" />
          {{ uploading === i ? 'Subiendo…' : 'Subir foto' }}
        </template>
        <input type="file" accept="image/*" :disabled="uploading >= 0" @change="upload(i, ($event.target as HTMLInputElement).files)" />
      </label>
      <div class="a-row__main a-form">
        <div class="a-form__field">
          <label :for="`pr-title-${i}`">Texto de la oferta</label>
          <input :id="`pr-title-${i}`" v-model="p.title" maxlength="120" placeholder="15% de descuento en radiadores solo por diciembre" />
        </div>
        <div class="a-form__row">
          <div class="a-form__field">
            <label :for="`pr-badge-${i}`">Etiqueta</label>
            <input :id="`pr-badge-${i}`" v-model="p.badge" maxlength="40" placeholder="Solo online" />
          </div>
          <div class="a-form__field">
            <label :for="`pr-href-${i}`">Enlace al tocarla</label>
            <input :id="`pr-href-${i}`" v-model="p.href" placeholder="/producto/rd-jc-011 o /#tienda" />
          </div>
        </div>
        <label class="a-form__checks"><input v-model="p.visible" type="checkbox" /> Visible en la página</label>
      </div>
      <div class="a-row__actions">
        <button type="button" class="a-btn a-btn--ghost" aria-label="Subir" :disabled="i === 0" @click="move(i, -1)"><i class="fa-solid fa-arrow-up" /></button>
        <button type="button" class="a-btn a-btn--ghost" aria-label="Bajar" :disabled="i === items.length - 1" @click="move(i, 1)"><i class="fa-solid fa-arrow-down" /></button>
        <button type="button" class="a-btn a-btn--danger" @click="items.splice(i, 1)">Quitar</button>
      </div>
    </li>
    <li v-if="!items.length" class="a-card">Todavía no hay ofertas.</li>
  </ul>
  <button type="button" class="a-btn a-btn--ghost" style="margin-top: 1rem" :disabled="items.length >= 12" @click="add">+ Agregar oferta</button>
</template>
