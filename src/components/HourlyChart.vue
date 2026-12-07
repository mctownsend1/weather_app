<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import Chart from 'chart.js/auto';

const props = defineProps({ hourly: Array, unit: String, city: String });
const canvas = ref(); let chart;

function render() {
    chart?.destroy(); chart = new Chart(canvas.value, {
        type: 'bar',
        data: {
            labels: props.hourly.map(h => h.time.slice(-5)),
            datasets: [{
                type: 'line', label: `Temperature (°${props.unit})`,
                data: props.hourly.map(h => props.unit === 'F' ? h.temp_f : h.temp_c),
                yAxisID: 'temperature', borderColor: '#527345', backgroundColor: '#52734512', fill: true, tension: .35, pointRadius: 2, order: 0
            },
            { label: 'Rain (in)', data: props.hourly.map(h => h.precip_in), yAxisID: 'rain', backgroundColor: '#809eb4', order: 1 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
            plugins: { legend: { position: 'bottom' } }, scales: {
                x: {
                    ticks: { maxTicksLimit: 8 },
                    grid: { display: false }
                }, temperature: {
                    type: 'linear', position: 'left',
                    title: { display: true, text: `Temperature °${props.unit}` }
                },
                rain: {
                    type: 'linear', position: 'right', min: 0, suggestedMax: 5, grid: { drawOnChartArea: false },
                    title: { display: true, text: 'Rain (in)' }
                }
            }
        }
    });
}
onMounted(render); watch(() => [props.hourly, props.unit], render, { deep: true }); onBeforeUnmount(() => chart?.destroy());
</script>
<template>
    <article class="panel">
        <h2>An hourly look at today</h2>
        <p>Hourly temperature and rainfall in {{ city }}</p>
        <div class="chart-container"><canvas ref="canvas" role="img"
                aria-label="Hourly temperature and rainfall chart"></canvas>
        </div>
    </article>
</template>