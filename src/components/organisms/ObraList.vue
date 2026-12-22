<template>
	<section class="page-surface directory-page" aria-labelledby="obras-title">
		<div class="directory-header">
			<PageHeader
				eyebrow="Biblioteca"
				title="Obras"
				title-id="obras-title"
				description="Filtre por gênero literário ou pesquise pelo título."
			/>
			<SearchField
				id="obra-search"
				v-model="searchQuery"
				label="Buscar obra"
				placeholder="Pesquisar obra"
			/>
		</div>

		<div class="directory-layout">
			<FilterPanel
				v-model="activeFilterOption"
				title="Gêneros"
				all-label="Todos"
				:options="GenerosLiterarios.generoLiterario"
			/>

			<div class="results-panel" aria-live="polite">
				<div v-if="loading" class="results-grid">
					<div v-for="item in 6" :key="item" class="work-card skeleton-card">
						<span class="line skeleton"></span>
						<span class="short-line skeleton"></span>
					</div>
				</div>

				<div v-else-if="errorMessage" class="status-box" role="alert">
					{{ errorMessage }}
					<button type="button" class="ui-button secondary" @click="getObras">
						Tentar novamente
					</button>
				</div>

				<div v-else-if="resultQuery.length === 0" class="status-box">
					Nenhuma obra encontrada.
				</div>

				<div v-else class="results-grid">
					<button
						v-for="obra in resultQuery"
						:key="obra.id"
						type="button"
						class="work-card"
						@click="show_obra(obra.id)"
					>
						<span>
							<strong>{{ obra.nome }}</strong>
							<small>Ver detalhes da obra</small>
						</span>
					</button>
				</div>
			</div>
		</div>
	</section>
</template>

<script>
import { api } from '../../services/api'
import { normalizeText } from '../../services/youtube'
import FilterPanel from '../molecules/FilterPanel.vue'
import PageHeader from '../molecules/PageHeader.vue'
import SearchField from '../molecules/SearchField.vue'

export default {
	name: 'ObraList',
	components: { FilterPanel, PageHeader, SearchField },
	data() {
		return {
			obras: { obra: [] },
			searchQuery: '',
			activeFilterOption: '',
			GenerosLiterarios: { generoLiterario: [] },
			loading: true,
			errorMessage: '',
		}
	},
	methods: {
		async getObras() {
			this.loading = true
			this.errorMessage = ''

			try {
				const res = await api.get('/lista_obra')
				this.obras = res.data || { obra: [] }
			} catch (error) {
				console.error(error)
				this.obras = { obra: [] }
				this.errorMessage = 'Não foi possível carregar as obras.'
			} finally {
				this.loading = false
			}
		},
		async getGenerosLiterarios() {
			try {
				const res = await api.get('/lista_generos_literarios')
				this.GenerosLiterarios = res.data || { generoLiterario: [] }
			} catch (error) {
				console.error(error)
				this.GenerosLiterarios = { generoLiterario: [] }
			}
		},
		show_obra(id) {
			this.$router.push({ name: 'ObraShow', params: { id } })
		},
	},
	mounted() {
		this.getObras()
		this.getGenerosLiterarios()
	},
	computed: {
		resultQuery() {
			const genero = this.activeFilterOption
			const obras = (this.obras.obra || []).filter(
				(item) => !genero || item.id_genero_literario === genero
			)
			const terms = normalizeText(this.searchQuery).split(/\s+/).filter(Boolean)

			if (!terms.length) {
				return obras
			}

			return obras.filter((item) => {
				const nome = normalizeText(item.nome)
				return terms.every((value) => nome.includes(value))
			})
		},
	},
}
</script>

<style scoped>
.directory-page {
	display: flex;
	flex-direction: column;
	gap: var(--space-6);
}

.directory-header {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(260px, 360px);
	gap: var(--space-5);
	align-items: end;
}


.directory-layout {
	display: grid;
	grid-template-columns: 260px minmax(0, 1fr);
	gap: var(--space-5);
	align-items: start;
}





.results-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
	gap: var(--space-3);
}

.work-card {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
	min-height: 110px;
	padding: var(--space-4);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-md);
	background: var(--color-surface);
	color: var(--color-text);
	text-align: left;
	box-shadow: var(--shadow-sm);
	cursor: pointer;
	transition:
		transform 160ms ease,
		border-color 160ms ease,
		box-shadow 160ms ease;
}

.work-card::after {
	content: "Abrir";
	color: var(--color-primary);
	font-size: 0.8rem;
	font-weight: 800;
}

.work-card:hover {
	transform: translateY(-2px);
	border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border));
	box-shadow: var(--shadow-md);
}

.work-card strong,
.work-card small {
	display: block;
}

.work-card small {
	margin-top: var(--space-2);
	color: var(--color-muted);
}

.line,
.short-line {
	display: block;
	height: 16px;
	border-radius: 999px;
}

.line {
	width: 70%;
}

.short-line {
	width: 42%;
}

.skeleton-card {
	display: grid;
	align-content: center;
	gap: var(--space-3);
	cursor: default;
}

.skeleton-card::after {
	content: "";
}

@media (max-width: 820px) {
	.directory-header,
	.directory-layout {
		grid-template-columns: 1fr;
	}

}
</style>
