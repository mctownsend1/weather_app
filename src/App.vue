<script setup>
import { computed, onMounted, ref } from 'vue';
import { useWeather } from './useWeather.js';
import SearchInput from './components/SearchInput.vue';
import HourlyChart from './components/HourlyChart.vue';
import ThreeDayForecast from './components/ThreeDayForecast.vue';

const { selectedQuery, pendingQuery, unit, tab, status, loading, places, location, current, daily, hourly, upcoming, temp, date, accept, select, remove, cancel } = useWeather();

const heroBackground = computed(() => {

    const condition =
        current.value?.condition?.text?.toLowerCase() || '';

    let image;

    if (
        condition.includes('rain') ||
        condition.includes('drizzle') ||
        condition.includes('thunder') ||
        condition.includes('shower')
    ) {
        image = '/images/rainy.jpg';

    } else if (
        condition.includes('sunny') ||
        condition.includes('clear') 
    ) {
        image = '/images/sunny.jpg';
    
    } else if (
        condition.includes('cloudy') ||
        condition.includes('overcast') 
    ) {
        image = '/images/cloudy.jpg';
    }

    if (!image) {
        return {};
    }

    return {
        backgroundImage: `
            linear-gradient(
                90deg,
                rgba(0, 0, 0, 0.55),
                rgba(0, 0, 0, 0.15)
            ),
            url('${image}')
        `
    };
});

const tabs = [['today', 'Today'], ['hourly', 'Hourly'], ['daily', '3 Day Forecast']];
const today = computed(() => daily.value[0]);
const metrics = computed(() => current.value ? [
  ['Wind speed', current.value.wind_mph, 'mph', 'At your location'], ['Humidity', current.value.humidity, '% ', current.value.humidity >= 70 ? 'High humidity' : 'Relative humidity'], 
  ['UV index', current.value.uv, '', current.value.uv < 3 ? 'Low exposure' : current.value.uv < 6 ? 'Moderate exposure' : 'High exposure'], 
  ['Rain today', today.value?.day.totalprecip_in, 'in', 'Daily total']] : []);
const minutes = s => { const m = s?.match(/(\d+):(\d+)\s*(AM|PM)/i); return m ? (Number(m[1]) % 12 + (m[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m[2]) : null; };

function placeSubtitle(place) {
  if (pendingQuery.value === place.name) {
    return 'Loading weather...';
  }

  if (active(place) && current.value?.condition) {
    return current.value.condition.text
      + ' · '
      + temp(current.value.temp_c);
  }

  return place.country;
}

async function choose(place) {
  await select(place.name);
}

function active(place) {
  return place.name === selectedQuery.value;
}
function hourLabel(h, i) { if (i === 0) return 'Now'; return new Date(h.time.replace(' ', 'T')).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
onMounted(() => select(places.value[0]?.q || 'Raleigh'));
</script>

<template>
  <main>
    <header><h1><b>Megan's Weather App</b></h1>
      <SearchInput ref="search" @selection-start="cancel" @place-data="accept" />
    </header>
    <div class="heading">
      <h2>Your day, at a glance.</h2><span>{{ date }}</span>
    </div>
    <p v-if="loading" role="status">Loading weather…</p>
    <p v-if="status" role="status" class="status">{{ status }}</p>
    <div class="layout">
      <section class="main-column">
        <article v-if="current" class="hero" :style="heroBackground">
          <div class="hero-top" :style="heroBackground">
            <div>
              <h2>{{ location.name }}</h2>
              <p>{{ location.country }}</p>
            </div>
          </div>
          <div class="temperature">{{ temp(current.temp_c) }} <img :src="'https:' + current.condition.icon" alt="" />
          </div>
          <h3>{{ current.condition.text }}</h3>
          <p>Feels like {{ temp(current.feelslike_c) }} · H: {{ temp(today?.day.maxtemp_c) }} · L:
            {{ temp(today?.day.mintemp_c) }}</p>
        </article>
        <article v-else class="hero">
          <h2>Find your weather</h2>
          <p>Search for a place to see its forecast.</p>
        </article>
        <nav class="tabs" aria-label="Forecast"><button v-for="[id, label] in tabs" :key="id"
            :class="{ active: tab === id }" :aria-pressed="tab === id" @click="tab = id">{{ label }}</button></nav>
        <template v-if="current"><template v-if="tab === 'today'">
            <div class="metrics">
              <article v-for="m in metrics" :key="m[0]" class="metric">
                <span>{{ m[0] }}</span><strong>{{ m[1] }}
                  <small>{{ m[2] }}</small></strong><small>{{ m[3] }}</small>
              </article>
            </div>
            <article class="panel hours-panel">
              <div class="panel-heading">
                <h2>The hours ahead</h2><button @click="tab = 'hourly'">View hourly →</button>
              </div>
              <div class="hours-grid">
                <div v-for="(h, i) in upcoming" :key="h.time_epoch"><span>{{ hourLabel(h, i) }}</span><img
                    :src="'https:' + h.condition.icon" :alt="h.condition.text" /><strong>{{ temp(h.temp_c)
                    }}</strong><small>{{ h.precip_mm }}
                    mm</small></div>
              </div>
            </article>
          </template>
          <HourlyChart v-else-if="tab === 'hourly'" :hourly="hourly" :unit="unit" :city="location.name" />
          <ThreeDayForecast v-else :daily="daily" :city="location.name" :temp="temp" />
        </template>
      </section>
      <aside>
        <article class="panel">
          <h2>Your places</h2>
          <p>A world of weather, close to you.</p>
          <div v-for="p in places" :key="p.name + '-' + p.country" class="place" :class="{ active: active(p) }">
            <button type="button" class="select" :aria-pressed="active(p)" :aria-busy="pendingQuery === p.name"
              @click="choose(p)">
              {{ p.name }}

              <small>{{ placeSubtitle(p) }}</small>
            </button>

            <button type="button" :aria-label="'Remove ' + p.name" @click.stop="remove(p)">
              ×
            </button>
          </div>
        </article>
        <blockquote>“There’s no such thing as bad weather, only different kinds of good weather.”<cite>— John
            Ruskin</cite>
        </blockquote>
      </aside>
    </div>
  </main>
</template>
