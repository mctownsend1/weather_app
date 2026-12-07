import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { forecast } from './getWeather.js'

const defaultPlaces = [
  {
    name: 'Raleigh',
    country: 'United States',
  },
  {
    name: 'New York',
    country: 'United States',
  },
  {
    name: 'London',
    country: 'United Kingdom',
  },
]
export function useWeather() {
  const data = ref(null),
    unit = ref('F'),
    tab = ref('today'),
    status = ref(''),
    loading = ref(false)
  let initial
  initial = JSON.parse(localStorage.getItem('stillweather-live-places'))
  const places = ref(
    Array.isArray(initial) && initial.every((p) => p && typeof p.q === 'string')
      ? initial
      : defaultPlaces,
  )
  watch(
    places,
    (p) => {
      localStorage.setItem('stillweather-live-places', JSON.stringify(p))
    },
    { deep: true },
  )
  const selectedQuery = ref(null),
    pendingQuery = ref(null)
  let controller,
    sequence = 0
  function cancel() {
    controller?.abort()
    sequence++
    loading.value = false
    pendingQuery.value = null
  }

  function accept(payload, save = true) {
    cancel()

    const location = payload.location

    const existing = places.value.find(
      (place) => place.name === location.name && place.country === location.country,
    )

    if (save && !existing) {
      places.value.push({
        name: location.name,
        country: location.country,
      })
    }

    data.value = payload
    selectedQuery.value = location.name
    status.value = ''
  }
  async function select(q, save = false) {
    cancel()
    const token = sequence
    controller = new AbortController()
    loading.value = true
    status.value = ''
    const payload = await forecast(q, controller.signal)
    if (token === sequence) accept(payload, save)
  }
  async function select(q, save = false) {
    cancel()
    const token = sequence
    controller = new AbortController()
    pendingQuery.value = q
    loading.value = true
    status.value = ''
    const payload = await forecast(q, controller.signal)
    if (token === sequence) accept(payload, save, q)
  }
  function remove(place) {
    places.value = places.value.filter(
      (p) => !(p.name === place.name && p.country === place.country),
    )
  }
  const location = computed(() => data.value?.location),
    current = computed(() => data.value?.current),
    daily = computed(() => data.value?.forecast?.forecastday ?? []),
    hourly = computed(() => daily.value[0]?.hour ?? [])
  const upcoming = computed(() => {
    const now = location.value?.localtime_epoch ?? 0
    return daily.value
      .flatMap((d) => d.hour)
      .filter((h) => h.time_epoch >= Math.floor(now / 3600) * 3600)
      .slice(0, 6)
  })
  const temp = (n) => (n == null ? '—' : `${Math.round(unit.value === 'F' ? n * 1.8 + 32 : n)}°`)
  const date = computed(() =>
    location.value
      ? new Date(location.value.localtime.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })
      : '',
  )
  onBeforeUnmount(cancel)
  return {
    selectedQuery,
    pendingQuery,
    data,
    unit,
    tab,
    status,
    loading,
    places,
    location,
    current,
    daily,
    hourly,
    upcoming,
    temp,
    date,
    accept,
    select,
    remove,
    cancel,
  }
}
