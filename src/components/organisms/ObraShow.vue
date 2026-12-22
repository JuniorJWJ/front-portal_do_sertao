<template>
	<section class="page-surface detail-page" aria-labelledby="obra-title">
		<div v-if="loading" class="status-box">Carregando obra...</div>
		<div v-else-if="errorMessage" class="status-box" role="alert">
			{{ errorMessage }}
		</div>
		<template v-else>
			<header class="detail-header">
				<div>
					<p class="eyebrow">Obra</p>
					<h1 id="obra-title" class="page-title">{{ obra.nome }}</h1>
					<p class="muted">{{ autorNome }} · {{ generoNome }}</p>
				</div>
				<div class="actions">
					<button type="button" class="ui-button secondary" @click="goBack">
						Voltar
					</button>
					<a
						v-if="obra.endereco_pdf"
						class="ui-button"
						:href="obra.endereco_pdf"
						target="_blank"
						rel="noopener noreferrer"
					>
						Acessar obra
					</a>
				</div>
			</header>

			<div class="meta-grid">
				<article>
					<span>Autor</span>
					<strong>{{ autorNome }}</strong>
				</article>
				<article>
					<span>Gênero literário</span>
					<strong>{{ generoNome }}</strong>
				</article>
			</div>

			<article v-if="obra.endereco_audio" class="media-section">
				<h2>Áudio da obra</h2>
				<audio controls :src="obra.endereco_audio"></audio>
			</article>

			<article v-if="videoEmbedUrl" class="media-section">
				<h2>Vídeo da obra</h2>
				<div class="video-container">
					<iframe
						:src="videoEmbedUrl"
						title="Vídeo da obra"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
					></iframe>
				</div>
			</article>

			<article v-if="obra.endereco_pdf" class="media-section">
				<h2>Visualizar obra</h2>
				<div class="pdf-container">
					<iframe :src="obra.endereco_pdf" title="PDF da obra"></iframe>
				</div>
			</article>
		</template>
	</section>
</template>

<script>
import { api, getAuthConfig } from '../../services/api'

export default {
	name: 'ObraShow',
	data() {
		return {
			id: this.$route.params.id,
			obra: {},
			autorNome: '',
			generoNome: '',
			loading: true,
			errorMessage: '',
		}
	},
	computed: {
		videoEmbedUrl() {
			return this.obra.endereco_video
				? this.embedYouTubeURL(this.obra.endereco_video)
				: ''
		},
	},
	methods: {
		async getObra(id) {
			this.loading = true
			this.errorMessage = ''

			try {
				// Com token, dono/admin enxergam obras ainda pendentes.
				const res = await api.get(`/obra/${id}`, getAuthConfig())
				this.obra = res.data.obra[0]
				// Metadados são complementares: falha neles não derruba a página.
				await Promise.allSettled([
					this.getAutor(this.obra.id_autor),
					this.getGeneroLiterario(this.obra.id_genero_literario),
				])
			} catch (error) {
				console.error(error)
				this.errorMessage =
					error.response?.status === 404
						? 'Obra não encontrada ou ainda não publicada.'
						: 'Não foi possível carregar esta obra.'
			} finally {
				this.loading = false
			}
		},
		async getAutor(id) {
			const res = await api.get(`/autor/${id}`, getAuthConfig())
			this.autorNome = res.data.autor?.[0]?.nome || ''
		},
		async getGeneroLiterario(id) {
			const res = await api.get(`/genero_literario/${id}`)
			this.generoNome = res.data.generoLiterario?.[0]?.nome || ''
		},
		goBack() {
			window.history.back()
		},
		embedYouTubeURL(url) {
			// Aceita watch?v=, youtu.be/, shorts/ e embed/
			try {
				const parsed = new URL(url)
				let videoId = ''

				if (parsed.hostname.includes('youtu.be')) {
					videoId = parsed.pathname.slice(1).split('/')[0]
				} else if (parsed.searchParams.get('v')) {
					videoId = parsed.searchParams.get('v')
				} else {
					const match = parsed.pathname.match(/\/(shorts|embed)\/([^/]+)/)
					videoId = match ? match[2] : ''
				}

				return videoId ? `https://www.youtube.com/embed/${videoId}` : ''
			} catch {
				return ''
			}
		},
	},
	created() {
		this.getObra(this.$route.params.id)
	},
}
</script>

<style scoped>
.detail-page {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: var(--space-5);
}

.detail-header {
	display: flex;
	justify-content: space-between;
	gap: var(--space-4);
	align-items: start;
}

.actions {
	display: flex;
	gap: var(--space-2);
	flex-wrap: wrap;
}

.meta-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
	gap: var(--space-3);
}

.meta-grid article,
.media-section {
	padding: var(--space-4);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-md);
	background: var(--color-surface);
}

.meta-grid span {
	display: block;
	margin-bottom: var(--space-1);
	color: var(--color-muted);
	font-size: 0.85rem;
	font-weight: 800;
	text-transform: uppercase;
}

.media-section h2 {
	margin: 0 0 var(--space-3);
	font-size: 1rem;
}

audio {
	width: 100%;
}

.video-container {
	position: relative;
	width: 100%;
	aspect-ratio: 16 / 9;
	overflow: hidden;
	border-radius: var(--radius-md);
	background: var(--color-surface-muted);
}

.video-container iframe,
.pdf-container iframe {
	width: 100%;
	border: 0;
}

.video-container iframe {
	position: absolute;
	inset: 0;
	height: 100%;
}

.pdf-container {
	overflow: hidden;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-md);
	background: var(--color-surface-muted);
}

.pdf-container iframe {
	display: block;
	height: min(72vh, 720px);
}

@media (max-width: 720px) {
	.detail-header {
		flex-direction: column;
	}

	.actions,
	.actions .ui-button {
		width: 100%;
	}
}
</style>
