export const DATA_CACHE_NAME = 'bible-reader-data-v1'

export interface OfflineStatus {
  supported: boolean
  ready: boolean
  cachedCount: number
  totalCount: number
}

export function getOfflineDataUrls(): string[] {
  const base = import.meta.env.BASE_URL
  return [
    `${base}data/ckjv.json`,
    `${base}data/jasher.json`,
    `${base}devotional-plan.json`,
    `${base}book-intros.json`,
  ]
}

export function registerOfflineServiceWorker(): void {
  if (!import.meta.env.PROD) return
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL
    navigator.serviceWorker
      .register(`${base}sw.js`, { scope: base })
      .catch(() => { /* ignore registration error in unsupported contexts */ })
  })
}

export async function checkOfflineStatus(): Promise<OfflineStatus> {
  const urls = getOfflineDataUrls()
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { supported: false, ready: false, cachedCount: 0, totalCount: urls.length }
  }
  try {
    const cache = await caches.open(DATA_CACHE_NAME)
    const matches = await Promise.all(urls.map((url) => cache.match(url)))
    const cachedCount = matches.filter(Boolean).length
    return {
      supported: true,
      ready: cachedCount === urls.length,
      cachedCount,
      totalCount: urls.length,
    }
  } catch {
    return { supported: false, ready: false, cachedCount: 0, totalCount: urls.length }
  }
}

export async function downloadOfflineBundle(
  onProgress?: (done: number, total: number) => void
): Promise<OfflineStatus> {
  const urls = getOfflineDataUrls()
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { supported: false, ready: false, cachedCount: 0, totalCount: urls.length }
  }

  const cache = await caches.open(DATA_CACHE_NAME)
  let done = 0
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'reload' })
      if (res.ok) {
        await cache.put(url, res)
      }
    } catch {
      // Keep any previously cached copy intact if a file fails while offline
    }
    done += 1
    onProgress?.(done, urls.length)
  }

  return checkOfflineStatus()
}
