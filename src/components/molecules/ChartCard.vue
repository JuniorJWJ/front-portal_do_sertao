<template>
	<article class="chart-card" :class="{ 'chart-card--wide': wide }">
		<h2>{{ title }}</h2>
		<div class="chart-area">
			<component :is="chart" :data="chartData" :options="options" />
		</div>
	</article>
</template>

<script>
import { Bar, Pie } from 'vue-chartjs'
import {
	Chart as ChartJS,
	Title,
	Tooltip,
	Legend,
	ArcElement,
	BarElement,
	CategoryScale,
	LinearScale,
} from 'chart.js'
import { barChartOptions, chartOptions } from '../../services/chartTheme'

ChartJS.register(Title, Tooltip, Legend, ArcElement, BarElement, CategoryScale, LinearScale)

/**
 * Molécula: cartão com um gráfico do Chart.js já integrado ao tema.
 * Uso: <ChartCard title="Autores por cidade" type="bar" wide :chart-data="data" />
 */
export default {
	name: 'ChartCard',
	props: {
		title: { type: String, required: true },
		chartData: { type: Object, required: true },
		type: { type: String, default: 'pie' }, // 'pie' | 'bar'
		wide: { type: Boolean, default: false },
	},
	computed: {
		chart() {
			return this.type === 'bar' ? Bar : Pie
		},
		options() {
			return this.type === 'bar' ? barChartOptions() : chartOptions()
		},
	},
}
</script>

<style scoped src="../../styles/chart-card.css"></style>
