<script setup>
defineProps({ daily: Array, city: String, temp: Function });
const weekday = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });

</script>

<template>
  <article class="panel">
    <h2>A look ahead</h2>
    <p>Your three-day forecast for {{ city }}</p>
    <table class="forecast-table">
      <thead>
        <tr>
          <th>Day</th>
          <th>Conditions</th>
          <th>High</th>
          <th>Low</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(day,i) in daily" :key="day.date">
          <td>{{ i===0 ? 'Today' : weekday(day.date) }}</td>
          <td>{{ day.day.condition.text }}</td>
          <td>{{ temp(day.day.maxtemp_c) }}</td>
          <td>{{ temp(day.day.mintemp_c) }}</td>
        </tr>
      </tbody>
    </table>
  </article>
</template>