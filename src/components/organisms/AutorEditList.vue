<template>
	<section class="page-surface" aria-labelledby="autor-admin-title">
		<PageHeader
			class="list-header"
			eyebrow="Administração"
			title="Gerenciar autores"
			title-id="autor-admin-title"
			description="Aprove, edite ou exclua cadastros de autores."
		/>

		<p v-if="feedback" class="notice error" role="alert">{{ feedback }}</p>

		<div v-if="!loading && autores.length === 0" class="status-box">
			Nenhum autor cadastrado.
		</div>

		<div v-if="loading || autores.length > 0" class="table-wrapper">
			<table class="data-table">
				<thead>
					<tr>
						<th scope="col">Autor</th>
						<th scope="col">Status</th>
						<th scope="col">Ações</th>
					</tr>
				</thead>
				<tbody v-if="loading">
					<tr v-for="i in 5" :key="i">
						<td>
							<div class="author-cell">
								<span class="skeleton skel-avatar"></span>
								<span class="skeleton skel-text medium"></span>
							</div>
						</td>
						<td><span class="skeleton skel-badge"></span></td>
						<td>
							<div class="table-actions">
								<span class="skeleton skel-btn"></span>
								<span class="skeleton skel-btn"></span>
								<span class="skeleton skel-btn"></span>
							</div>
						</td>
					</tr>
				</tbody>
				<tbody v-else>
					<tr v-for="item in autores" :key="item.id">
						<td>
							<div class="author-cell">
								<img
									:src="item.endereco_foto"
									:alt="`Foto de ${item.nome}`"
									loading="lazy"
								/>
								<span>
									<strong>{{ item.nome }}</strong>
									<small>{{ item.email }}</small>
								</span>
							</div>
						</td>
						<td>
							<StatusBadge :approved="item.aprovado === 1" />
						</td>
						<td>
							<div class="table-actions">
								<button
									type="button"
									class="ui-button secondary small"
									@click="editAutor(item.id)"
								>
									Editar
								</button>
								<button
									v-if="item.aprovado !== 1"
									type="button"
									class="ui-button small"
									:disabled="actingId === item.id"
									@click="approveAutor(item.id)"
								>
									Aprovar
								</button>
								<button
									type="button"
									class="ui-button danger small"
									:disabled="actingId === item.id"
									@click="deleteAutor(item)"
								>
									Excluir
								</button>
							</div>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<ConfirmDialog ref="confirm" />
	</section>
</template>

<script>
import { api, getAuthConfig } from '../../services/api'
import StatusBadge from '../atoms/StatusBadge.vue'
import ConfirmDialog from '../molecules/ConfirmDialog.vue'
import PageHeader from '../molecules/PageHeader.vue'

export default {
	name: 'AutorEditList',
	components: { ConfirmDialog, PageHeader, StatusBadge },
	data() {
		return {
			autores: [],
			loading: true,
			feedback: '',
			actingId: null,
		}
	},
	methods: {
		async getAutores() {
			this.loading = true

			try {
				const res = await api.get('/lista_autor_adm', getAuthConfig())
				this.autores = res.data?.autor || []
			} catch (error) {
				console.error(error)
				this.autores = []
				this.feedback = 'Não foi possível carregar os autores.'
			} finally {
				this.loading = false
			}
		},
		async deleteAutor(autor) {
			const confirmed = await this.$refs.confirm.ask({
				title: 'Excluir autor',
				message: `Excluir o autor "${autor.nome}"? Essa ação não pode ser desfeita.`,
			})
			if (!confirmed) return

			this.feedback = ''
			this.actingId = autor.id

			try {
				await api.delete(`/autor/delete/${autor.id}`, getAuthConfig())
				this.$toast.success('Autor excluído.')
				await this.getAutores()
			} catch (error) {
				console.error(error)
				this.feedback =
					error.response?.data?.mensagem || 'Não foi possível excluir o autor.'
			} finally {
				this.actingId = null
			}
		},
		async approveAutor(id) {
			this.feedback = ''
			this.actingId = id

			try {
				await api.patch(`/autor/approv/${id}`, null, getAuthConfig())
				this.$toast.success('Autor aprovado. Ele já pode fazer login.')
				await this.getAutores()
			} catch (error) {
				console.error(error)
				this.feedback =
					error.response?.data?.mensagem || 'Não foi possível aprovar o autor.'
			} finally {
				this.actingId = null
			}
		},
		editAutor(id) {
			this.$router.push({ name: 'AutorEditView', params: { id } })
		},
	},
	mounted() {
		this.getAutores()
	},
}
</script>

<style scoped>
.list-header {
	margin-bottom: var(--space-5);
}

.notice {
	margin-bottom: var(--space-4);
}

.author-cell {
	display: flex;
	align-items: center;
	gap: var(--space-3);
}

.author-cell img {
	width: 44px;
	height: 44px;
	border-radius: 999px;
	object-fit: cover;
	flex: 0 0 auto;
}

.author-cell strong,
.author-cell small {
	display: block;
}

.author-cell small {
	color: var(--color-muted);
}
</style>
