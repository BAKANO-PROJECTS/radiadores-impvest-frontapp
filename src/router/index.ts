import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: () => import('@/views/HomeView.vue') },
    { path: '/producto/:slug', name: 'Product', component: () => import('@/views/ProductView.vue') },
    { path: '/pago', name: 'Pay', component: () => import('@/views/PayView.vue'), meta: { title: 'Pagar pedido · Radiadores Impvest' } },
    { path: '/pago/respuesta', name: 'PaymentResult', component: () => import('@/views/PaymentResultView.vue'), meta: { title: 'Pago · Radiadores Impvest' } },
    { path: '/admin/login', name: 'Login', component: () => import('@/views/admin/LoginView.vue'), meta: { bare: true, title: 'Panel Impvest' } },
    {
      path: '/admin',
      component: () => import('@/views/admin/AdminLayoutView.vue'),
      meta: { bare: true, requiresAdmin: true, title: 'Panel Impvest' },
      children: [
        { path: '', name: 'Dashboard', component: () => import('@/views/admin/DashboardView.vue') },
        { path: 'productos', name: 'AdminProducts', component: () => import('@/views/admin/ProductsView.vue') },
        { path: 'productos/:id', name: 'AdminProductEdit', component: () => import('@/views/admin/ProductEditView.vue') },
        { path: 'pedidos', name: 'AdminOrders', component: () => import('@/views/admin/OrdersView.vue') },
        { path: 'banners', name: 'AdminBanners', component: () => import('@/views/admin/BannersView.vue') },
        { path: 'productos-inicio', name: 'AdminLines', component: () => import('@/views/admin/LinesView.vue') },
        { path: 'ofertas', name: 'AdminPromos', component: () => import('@/views/admin/PromosView.vue') },
        { path: 'resenas', name: 'AdminReviews', component: () => import('@/views/admin/ReviewsView.vue') },
        { path: 'equipo', name: 'AdminTeam', component: () => import('@/views/admin/TeamView.vue') },
      ],
    },
    {
      path: '/interno',
      name: 'Internal',
      component: () => import('@/views/InternalView.vue'),
      meta: { bare: true, requiresStaff: true, title: 'Impvest · Plataforma interna' },
    },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFoundView.vue') },
  ],
  scrollBehavior(to, _from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 120 }
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const admin = to.matched.some((r) => r.meta.requiresAdmin)
  const staff = to.matched.some((r) => r.meta.requiresStaff)
  if (!admin && !staff) return true
  const user = useUserStore()
  await user.restore()
  const ok = admin ? user.isAdmin : user.isStaff
  return ok ? true : { name: 'Login', query: { next: to.fullPath } }
})

router.afterEach((to) => {
  if (to.meta.title) document.title = String(to.meta.title)
})

export default router
