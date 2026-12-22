<template>
	<section class="page-surface dados-autores" aria-labelledby="dados-title">
		<PageHeader
			eyebrow="Estatísticas"
			title="Dados dos Autores"
			title-id="dados-title"
			description="Distribuição demográfica dos autores cadastrados no portal."
		/>

		<div v-if="loading" class="status-box">Carregando dados...</div>
		<div v-else-if="errorMessage" class="status-box" role="alert">
			{{ errorMessage }}
		</div>
		<div v-else class="charts-grid">
			<ChartCard
				v-for="chart in charts"
				:key="chart.title"
				:title="chart.title"
				:type="chart.type"
				:wide="chart.wide"
				:chart-data="chart.data"
			/>
		</div>
	</section>
</template>

<script>
import { api } from '../../services/api'
import { chartPalette } from '../../services/chartTheme'
import PageHeader from '../molecules/PageHeader.vue'
import ChartCard from '../molecules/ChartCard.vue'

export default {
	name: 'DadosAutores',
	components: { PageHeader, ChartCard },
	data() {
		return {
			charts: [],
			cityNames: {},
			autores: [],
			loading: true,
			errorMessage: '',
		}
	},
	mounted() {
		this.fetchData()
	},
	methods: {
		/** Conta autores por valor de um campo e monta o dataset com a paleta do tema. */
		countBy(label, value) {
			const counts = {}
			this.autores.forEach((autor) => {
				const key = value(autor)
				counts[key] = (counts[key] || 0) + 1
			})
			const labels = Object.keys(counts)
			return {
				labels,
				datasets: [{ label, data: Object.values(counts), ...chartPalette(labels.length), borderWidth: 1 }],
			}
		},

		async fetchData() {
			this.loading = true
			this.errorMessage = ''

			try {
				const [cidades, autores] = await Promise.all([
					api.get('/lista_cidade'),
					api.get('/lista_autor'),
				])
				this.cityNames = Object.fromEntries(
					(cidades.data?.cidade || []).map((c) => [c.id, c.nome])
				)
				this.autores = autores.data?.autor || []
				if (!this.autores.length) return

				this.charts = [
					{
						title: 'Autores por Cidade',
						type: 'bar',
						wide: true,
						data: this.countBy('Número de Autores por Cidade', (a) => this.cityNames[a.id_cidade] || 'Desconhecida'),
					},
					{
						title: 'Distribuição de Gênero dos Autores',
						type: 'pie',
						data: this.countBy('Gênero', (a) => a.genero),
					},
					{
						title: 'Distribuição de Cor/Raça dos Autores',
						type: 'pie',
						data: this.countBy('Cor/Raça', (a) => a.cor_de_pele),
					},
				]
			} catch (error) {
				console.error(error)
				this.errorMessage = 'Não foi possível carregar os dados dos autores.'
			} finally {
				this.loading = false
			}
		},
	},
}
</script>

<style scoped>
.dados-autores {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: var(--space-5);
}

.charts-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--space-4);
}

/* O gráfico de cidades (barras) ocupa a largura toda */
.charts-grid :deep(.chart-card--wide) {
	grid-column: 1 / -1;
}

@media (max-width: 820px) {
	.charts-grid {
		grid-template-columns: 1fr;
	}
}
</style>
