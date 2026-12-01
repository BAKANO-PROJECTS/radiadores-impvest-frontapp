<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { PRODUCT_LINES } from '@/config/site'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import type { LineOverride } from '@/types'
import { errorMessage } from '@/utils/format'
import { imageUrl } from '@/utils/media'

const toast = useToastStore()
// Siempre las 7 líneas del inicio; lo guardado reemplaza foto o texto.
const items = ref<LineOverride[]>(PRODUCT_LINES.map((l) => ({ category: l.category, title: '', text: '', image: null })))
const loading = ref(true)
const saving = ref(false)
const uploading = ref(-1)

onMounted(async () => {
  try {
    const saved = await adminService.content('lines')
    items.value = items.value.map((it) => ({ ...it, ...saved.find((s) => s.category === it.category) }))
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    loading.value = false
  }
})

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

async function save() {
  saving.value = true
  try {
    await adminService.saveContent('lines', items.value)
    toast.show('Productos del inicio guardados')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="admin__title">
    <h1>Productos del inicio</h1>
    <button type="button" class="a-btn" :disabled="saving || loading || uploading >= 0" @click="save">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button>
  </div>
  <p class="a-hint">
    Las tarjetas de "Autopartes 100% confiables". Cambia la foto o el texto de cada una; lo que dejes vacío queda como está ahora.
    Foto recomendada 800×600 px (horizontal), ya con su fondo.
  </p>
  <p v-if="loading">Cargando…</p>
  <ul v-else class="a-list">
    <li v-for="(l, i) in items" :key="l.category" class="a-row a-row--banner">
      <label class="uploader__drop">
        <img :src="l.image ? imageUrl(l.image.url, 400) : PRODUCT_LINES[i].img" :alt="`Foto de ${PRODUCT_LINES[i].title}`" />
        <span>
          <i class="fa-solid" :class="uploading === i ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'" aria-hidden="true" />
          {{ uploading === i ? 'Subiendo…' : 'Cambiar foto' }}
        </span>
        <input type="file" accept="image/*" :disabled="uploading >= 0" @change="upload(i, ($event.target as HTMLInputElement).files)" />
      </label>
      <div class="a-row__main a-form">
        <div class="a-form__field">
          <label :for="`ln-title-${i}`">Título</label>
          <input :id="`ln-title-${i}`" v-model="l.title" maxlength="80" :placeholder="PRODUCT_LINES[i].title" />
        </div>
        <div class="a-form__field">
          <label :for="`ln-text-${i}`">Texto corto</label>
          <input :id="`ln-text-${i}`" v-model="l.text" maxlength="200" :placeholder="PRODUCT_LINES[i].text" />
        </div>
      </div>
      <div class="a-row__actions">
        <button v-if="l.image" type="button" class="a-btn a-btn--ghost" @click="l.image = null">Volver a la foto original</button>
      </div>
    </li>
  </ul>
</template>
