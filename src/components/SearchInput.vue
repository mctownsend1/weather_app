<script setup>
import { reactive } from 'vue';
import { requestWeather, forecast } from '../getWeather.js';

const emit = defineEmits(['place-data', 'selection-start']);

const searchTerm = reactive({
  query: '',
  timeout: null,
  results: null,
});

let controller;

function handleSearch() {
  searchTerm.results = null;
  searchTerm.error = '';
  searchTerm.loading = false;
  const q = searchTerm.query.trim();
  if (!q) return;
  searchTerm.timeout = setTimeout(async () => {
    controller = new AbortController();
    searchTerm.loading = true;
    const data = await requestWeather('search', { q }, controller.signal);
    searchTerm.results = data;
  }, 500);
}

async function getWeather(id) {
  emit('selection-start');
  controller = new AbortController();
  searchTerm.loading = true;
  searchTerm.error = '';
  const data = await forecast(`id:${id}`, controller.signal);
  emit('place-data', data);
  searchTerm.query = '';
  searchTerm.results = null;
}

</script>

<template>
  <div class="city-search" @keydown.esc="close">
    <form @submit.prevent="searchTerm.results?.length && getWeather(searchTerm.results[0].id)">
      <input v-model="searchTerm.query" @input="handleSearch" placeholder="Search for a city..."
        aria-label="Search for a place" autocomplete="off" />
    </form>
    <div v-if="searchTerm.results" class="suggestions" aria-live="polite">
      <p v-if="searchTerm.results?.length === 0">No matching places.</p>
      <button v-for="place in searchTerm.results" :key="place.id" @click="getWeather(place.id)" type="button">{{
        [place.name, place.region, place.country].filter(Boolean).join(', ') }}</button>
    </div>
  </div>
</template>