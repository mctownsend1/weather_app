const API_KEY = 'a8ef1c96e799483daae202740260212'

const BASE_URL = 'https://api.weatherapi.com/v1'

export async function requestWeather(endpoint, params, signal) {
  const query = new URLSearchParams({
    key: API_KEY,
    ...params,
  })

  const res = await fetch(`${BASE_URL}/${endpoint}.json?${query}`, { signal })

  const data = await res.json()

  if (!res.ok || data.error) {
    throw new Error(data.error?.message || 'Weather request failed.')
  }

  return data
}

export const forecast = (city, signal) => {
  if (typeof city !== 'string' || !city.trim()) {
    throw new Error('A valid city name is required.')
  }

  return requestWeather(
    'forecast',
    {
      q: city.trim(),
      days: 3,
      aqi: 'no',
      alerts: 'no',
    },
    signal,
  )
}
