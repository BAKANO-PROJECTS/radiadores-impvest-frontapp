<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import type { StaffUser } from '@/types'
import { errorMessage } from '@/utils/format'

const toast = useToastStore()
const users = ref<StaffUser[]>([])
const loading = ref(true)
const sending = ref(false)
const form = reactive({ name: '', email: '', password: '' })

onMounted(async () => {
  try {
    users.value = await adminService.staff()
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    loading.value = false
  }
})

async function create() {
  sending.value = true
  try {
    users.value.push(await adminService.createStaff({ ...form }))
    Object.assign(form, { name: '', email: '', password: '' })
    toast.show('Cuenta creada')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  } finally {
    sending.value = false
  }
}

async function update(u: StaffUser, input: { isActive?: boolean; password?: string }) {
  try {
    Object.assign(u, await adminService.updateStaff(u.id, input))
    toast.show(input.password ? 'Contraseña cambiada' : 'Cuenta actualizada')
  } catch (e) {
    toast.show(errorMessage(e), 'error')
  }
}

function resetPassword(u: StaffUser) {
  const password = prompt(`Nueva contraseña para ${u.email} (mínimo 8 caracteres)`)
  if (password) update(u, { password })
}
</script>

<template>
  <div class="admin__title">
    <h1>Equipo</h1>
    <a href="/interno" target="_blank" class="a-btn a-btn--ghost">Abrir plataforma interna</a>
  </div>
  <p class="a-hint">
    Cuentas de tus vendedores para la plataforma interna (/interno): ven la tienda con medidas, fotos y notas privadas de cada producto.
    No pueden editar nada ni entrar a este panel.
  </p>

  <form class="a-card a-form" @submit.prevent="create">
    <div class="a-form__row">
      <div class="a-form__field">
        <label for="tm-name">Nombre</label>
        <input id="tm-name" v-model="form.name" required />
      </div>
      <div class="a-form__field">
        <label for="tm-email">Correo (usuario)</label>
        <input id="tm-email" v-model="form.email" type="email" autocomplete="off" required />
      </div>
      <div class="a-form__field">
        <label for="tm-pass">Contraseña</label>
        <input id="tm-pass" v-model="form.password" type="text" minlength="8" autocomplete="new-password" required />
      </div>
    </div>
    <div class="a-form__actions">
      <button type="submit" class="a-btn" :disabled="sending">{{ sending ? 'Creando…' : 'Crear cuenta' }}</button>
    </div>
  </form>

  <p v-if="loading">Cargando…</p>
  <ul v-else class="a-list" style="margin-top: 1rem">
    <li v-for="u in users" :key="u.id" class="a-row">
      <div class="a-row__main">
        <strong>{{ u.name || u.email }}</strong>
        <small>{{ u.email }} · {{ u.lastLoginAt ? `último ingreso ${new Date(u.lastLoginAt).toLocaleDateString('es-EC')}` : 'nunca ingresó' }}</small>
      </div>
      <div class="a-row__actions">
        <button type="button" class="a-badge" :class="u.isActive ? 'a-badge--on' : 'a-badge--off'" @click="update(u, { isActive: !u.isActive })">
          {{ u.isActive ? 'Activa' : 'Desactivada' }}
        </button>
        <button type="button" class="a-btn a-btn--ghost" @click="resetPassword(u)">Cambiar contraseña</button>
      </div>
    </li>
    <li v-if="!users.length" class="a-card">Todavía no hay cuentas del equipo.</li>
  </ul>
</template>
