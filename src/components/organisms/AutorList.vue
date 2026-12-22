<template>
	<section class="page-surface directory-page" aria-labelledby="autores-title">
		<div class="directory-header">
			<PageHeader
				eyebrow="Catálogo"
				title="Autores"
				title-id="autores-title"
				description="Explore autores aprovados por cidade ou nome."
			/>
			<SearchField
				id="autor-search"
				v-model="searchQuery"
				label="Buscar autor"
				placeholder="Digite o nome do autor"
			/>
		</div>

		<div class="directory-layout">
			<FilterPanel
				v-model="activeFilterOption"
				title="Cidades"
				all-label="Todas"
				:options="Cidade.cidade"
			/>

			<div class="results-panel" aria-live="polite">
				<div v-if="loading" class="results-grid">
					<div v-for="item in 4" :key="item" class="author-card skeleton-card">
						<span class="avatar skeleton"></span>
						<span class="line skeleton"></span>
					</div>
				</div>

				<div v-else-if="errorMessage" class="status-box" role="alert">
					{{ errorMessage }}
					<button type="button" class="ui-button secondary" @click="getAutores">
						Tentar novamente
					</button>
				</div>

				<div v-else-if="resultQuery.length === 0" class="status-box">
					Nenhum autor encontrado.
				</div>

				<div v-else class="results-grid">
					<button
						v-for="autor in resultQuery"
						:key="autor.id"
						type="button"
						class="author-card"
						@click="show_autor(autor.id)"
					>
						<img
							:src="autor.endereco_foto"
							:alt="`Foto de ${autor.nome}`"
							loading="lazy"
						/>
						<span>
							<strong>{{ autor.nome }}</strong>
							<small>{{ autor.profissao || 'Autor' }}</small>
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
	name: 'AutorList',
	components: { FilterPanel, PageHeader, SearchField },
	data() {
		return {
			autores: { autor: [] },
			searchQuery: '',
			activeFilterOption: '',
			Cidade: { cidade: [] },
			loading: true,
			errorMessage: '',
		}
	},
	methods: {
		async getAutores() {
			this.loading = true
			this.errorMessage = ''

			try {
				const res = await api.get('/lista_autor')
				this.autores = res.data || { autor: [] }
			} catch (error) {
				console.error(error)
				this.autores = { autor: [] }
				this.errorMessage = 'Não foi possível carregar os autores.'
			} finally {
				this.loading = false
			}
		},
		async getCidades() {
			try {
				const res = await api.get('/lista_cidade')
				this.Cidade = res.data || { cidade: [] }
			} catch (error) {
				console.error(error)
				this.Cidade = { cidade: [] }
			}
		},
		show_autor(id) {
			this.$router.push({ name: 'AutorShow', params: { id } })
		},
	},
	mounted() {
		this.getAutores()
		this.getCidades()
	},
	computed: {
		resultQuery() {
			const cidade = this.activeFilterOption
			const autores = (this.autores.autor || []).filter(
				(item) => !cidade || item.id_cidade === cidade
			)
			const terms = normalizeText(this.searchQuery).split(/\s+/).filter(Boolean)

			if (!terms.length) {
				return autores
			}

			return autores.filter((item) => {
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

.author-card {
	display: flex;
	align-items: center;
	gap: var(--space-3);
	width: 100%;
	min-height: 86px;
	padding: var(--space-3);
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

.author-card:hover {
	transform: translateY(-2px);
	border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border));
	box-shadow: var(--shadow-md);
}

.author-card img,
.avatar {
	width: 56px;
	height: 56px;
	border-radius: var(--radius-sm);
	object-fit: cover;
	flex: 0 0 auto;
}

.author-card strong,
.author-card small {
	display: block;
}

.author-card small {
	color: var(--color-muted);
	margin-top: var(--space-1);
}

.line {
	width: 55%;
	height: 16px;
	border-radius: 999px;
}

.skeleton-card {
	cursor: default;
}

@media (max-width: 820px) {
	.directory-header,
	.directory-layout {
		grid-template-columns: 1fr;
	}

}
</style>
