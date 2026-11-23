<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { BRANCHES } from '@/config/site'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import type { Review } from '@/types'
import { errorMessage } from '@/utils/format'

const toast = useToastStore()
const items = ref<Review[]>([])
const loading = ref(true)
const saving = ref(false)

onMounted(async () => {
  try {
    items.value = await adminService.content('reviews')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    loading.value = false
  }
})

const add = () => items.value.push({ author: '', branch: BRANCHES[0].name, stars: 5, text: '', visible: true })

async function save() {
  saving.value = true
  try {
    items.value = await adminService.saveContent('reviews', items.value)
    toast.show('Reseñas guardadas')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="admin__title">
    <h1>Reseñas de clientes</h1>
    <button type="button" class="a-btn" :disabled="saving || loading" @click="save">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button>
  </div>
  <p class="a-hint">Salen en "Clientes satisfechos", debajo de "Por qué trabajar con nosotros". Solo se publican las marcadas como visibles.</p>
  <p v-if="loading">Cargando…</p>
  <ul v-else class="a-list">
    <li v-for="(r, i) in items" :key="i" class="a-card a-form">
      <div class="a-form__row">
        <div class="a-form__field">
          <label :for="`rv-author-${i}`">Cliente</label>
          <input :id="`rv-author-${i}`" v-model="r.author" placeholder="María P." />
        </div>
        <div class="a-form__field">
          <label :for="`rv-branch-${i}`">Sucursal</label>
          <select :id="`rv-branch-${i}`" v-model="r.branch">
            <option value="Compra en línea">Compra en línea</option>
            <option v-for="b in BRANCHES" :key="b.id" :value="b.name">{{ b.name }}</option>
          </select>
        </div>
        <div class="a-form__field">
          <label :for="`rv-stars-${i}`">Estrellas</label>
          <select :id="`rv-stars-${i}`" v-model.number="r.stars">
            <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
      </div>
      <div class="a-form__field">
        <label :for="`rv-text-${i}`">Comentario</label>
        <textarea :id="`rv-text-${i}`" v-model="r.text" rows="2" maxlength="400" />
      </div>
      <div class="a-form__actions">
        <label class="a-form__checks"><input v-model="r.visible" type="checkbox" /> Visible en la página</label>
        <button type="button" class="a-btn a-btn--danger" @click="items.splice(i, 1)">Quitar</button>
      </div>
    </li>
    <li v-if="!items.length" class="a-card">Todavía no hay reseñas.</li>
  </ul>
  <button type="button" class="a-btn a-btn--ghost" style="margin-top: 1rem" :disabled="items.length >= 12" @click="add">+ Agregar reseña</button>
</template>
