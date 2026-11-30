import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const SITE_URL = 'https://memory.mhkarami97.ir'
const DEFAULT_TITLE = 'خاطره‌نامه | دفترچه خاطرات شخصی'
const DEFAULT_DESCRIPTION =
  'خاطره‌نامه؛ دفترچه خاطرات شخصی آفلاین، امن و بدون سرور با تقویم شمسی، ویرایشگر Markdown، ضبط صوت و تبدیل گفتار به متن، قفل بیومتریک، بکاپ رمزشده AES-256 و خروجی PDF.'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'timeline',
    component: () => import('@/views/TimelineView.vue'),
    meta: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
    },
  },
  {
    path: '/new',
    name: 'new-memory',
    component: () => import('@/views/EditorView.vue'),
    meta: {
      title: 'ثبت خاطره جدید | خاطره‌نامه',
      description: 'نگارش خاطره جدید با ویرایشگر Markdown، افزودن تصویر، ضبط صدا و تبدیل گفتار به متن آفلاین.',
    },
  },
  {
    path: '/edit/:id',
    name: 'edit-memory',
    component: () => import('@/views/EditorView.vue'),
    props: true,
    meta: {
      title: 'ویرایش خاطره | خاطره‌نامه',
      description: 'ویرایش متن، برچسب‌ها و پیوست‌های خاطره در محیط امن و آفلاین خاطره‌نامه.',
    },
  },
  {
    path: '/memory/:id',
    name: 'memory-detail',
    component: () => import('@/views/DetailView.vue'),
    props: true,
    meta: {
      title: 'مطالعه خاطره | خاطره‌نامه',
      description: 'نمایش جزئیات کامل خاطره همراه با تاریخ شمسی، رسانه‌ها و خروجی PDF در خاطره‌نامه.',
    },
  },
  {
    path: '/calendar',
    name: 'calendar',
    component: () => import('@/views/CalendarView.vue'),
    meta: {
      title: 'تقویم شمسی خاطرات | خاطره‌نامه',
      description: 'مرور خاطرات ثبت‌شده بر اساس تقویم ماهانه هجری شمسی و یادآور سال‌های گذشته.',
    },
  },
  {
    path: '/garden',
    name: 'garden',
    component: () => import('@/views/GardenView.vue'),
    meta: {
      title: 'باغ خاطرات | خاطره‌نامه',
      description: 'نمای بصری و آماری تداوم ثبت خاطرات و مرور مسیر نوشتن در خاطره‌نامه.',
    },
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('@/views/SearchView.vue'),
    meta: {
      title: 'جستجو در خاطرات | خاطره‌نامه',
      description: 'جستجوی سریع محلی در متن خاطرات، برچسب‌ها و اشخاص ثبت‌شده روی دستگاه.',
    },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: {
      title: 'تنظیمات و پشتیبان‌گیری | خاطره‌نامه',
      description: 'تنظیم قفل امنیتی، پشتیبان‌گیری رمزگذاری‌شده AES-256، یادآور روزانه و مدیریت حافظه محلی.',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

router.afterEach((to) => {
  if (typeof document === 'undefined') return
  const title = (to.meta.title as string | undefined) || DEFAULT_TITLE
  const description = (to.meta.description as string | undefined) || DEFAULT_DESCRIPTION
  const canonicalUrl = `${SITE_URL}${to.path === '/' ? '/' : to.path}`

  document.title = title
  setMeta('meta[name="description"]', 'name', 'description', description)
  setMeta('meta[property="og:title"]', 'property', 'og:title', title)
  setMeta('meta[property="og:description"]', 'property', 'og:description', description)
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', canonicalUrl)
})
