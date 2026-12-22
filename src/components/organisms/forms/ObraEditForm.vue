<template>
	<section class="form-page" aria-labelledby="obra-edit-title">
		<div v-if="loading" class="status-box">Carregando dados da obra...</div>
		<div v-else-if="loadError" class="status-box" role="alert">
			{{ loadError }}
		</div>

		<form v-else class="form-card" novalidate @submit.prevent="onSubmit">
			<div>
				<p class="eyebrow">Edição</p>
				<h1 id="obra-edit-title" class="page-title">Alterar obra</h1>
			</div>

			<FormField
				id="nome"
				v-model.trim="obra.nome"
				label="Nome da obra"
				:error="errors.nome"
			/>

			<FormField
				v-if="allowAuthorChange"
				id="select_autor"
				v-model="obra.id_autor"
				label="Autor"
				type="select"
				placeholder="Selecione o autor"
				:options="autores"
			/>
			<FormField
				id="select_genero_literario"
				v-model="obra.id_genero_literario"
				label="Gênero literário"
				type="select"
				placeholder="Selecione o gênero"
				:options="generos"
				:error="errors.genero"
			/>

			<FileDropzone
				id="pdfFile"
				v-model="pdfFile"
				label="Substituir PDF (opcional)"
				accept="application/pdf"
				hint="Envie um novo PDF apenas se quiser substituir o atual."
			/>
			<FileDropzone
				id="audioFile"
				v-model="audioFile"
				label="Arquivo de áudio (opcional)"
				accept="audio/*"
			/>
			<FormField
				id="endereco_video"
				v-model.trim="obra.endereco_video"
				label="Link do vídeo do YouTube (opcional)"
				type="url"
				placeholder="https://www.youtube.com/watch?v=..."
				:error="errors.endereco_video"
			/>
			<TermsCheckbox v-model="autorizacao" :error="errors.autorizacao" />

			<p v-if="submitError" class="notice error" role="alert">
				{{ submitError }}
			</p>

			<SubmitButton :loading="isSubmitting" label="Salvar alterações" />
		</form>
	</section>
</template>

<script>
import { api, getAuthConfig } from '../../../services/api'
import { focusFirstInvalid } from '../../../services/forms'
import { youtubeEmbedUrl } from '../../../services/youtube'
import SubmitButton from '../../atoms/SubmitButton.vue'
import FormField from '../../molecules/FormField.vue'
import FileDropzone from '../../molecules/FileDropzone.vue'
import TermsCheckbox from '../../molecules/TermsCheckbox.vue'

export default {
	name: 'ObraEditForm',
	components: { FormField, FileDropzone, SubmitButton, TermsCheckbox },
	props: {
		obraId: {
			type: [String, Number],
			required: true,
		},
		redirectRouteName: {
			type: String,
			required: true,
		},
		allowAuthorChange: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			obra: {
				nome: '',
				id_autor: '',
				id_genero_literario: '',
				endereco_video: '',
			},
			autorizacao: false,
			autores: [],
			generos: [],
			pdfFile: null,
			audioFile: null,
			errors: {},
			loading: true,
			loadError: '',
			isSubmitting: false,
			submitError: '',
		}
	},
	methods: {
		validateForm() {
			const errors = {}

			if (!this.obra.nome) errors.nome = 'Preencha o nome da obra.'
			if (!this.autorizacao) {
				errors.autorizacao = 'É necessário aceitar os termos para prosseguir.'
			}

			if (this.obra.endereco_video && !youtubeEmbedUrl(this.obra.endereco_video)) {
				errors.endereco_video = 'Cole um link de vídeo do YouTube (ex.: https://youtu.be/...) ou deixe em branco.'
			}

			this.errors = errors
			return Object.keys(errors).length === 0
		},
		async onSubmit() {
			this.submitError = ''

			if (!this.validateForm()) {
				this.$nextTick(focusFirstInvalid)
				return
			}

			const formData = new FormData()
			if (this.pdfFile) {
				formData.append('file', this.pdfFile)
			}
			if (this.audioFile) {
				formData.append('audioFile', this.audioFile)
			}
			formData.append('endereco_video', this.obra.endereco_video || '')
			formData.append('nome', this.obra.nome)
			formData.append('select_autor', this.obra.id_autor)
			formData.append('select_genero_literario', this.obra.id_genero_literario)

			this.isSubmitting = true

			try {
				await api.put(
					`/obra/update/${this.obraId}`,
					formData,
					getAuthConfig()
				)
				this.$toast.success('Obra atualizada com sucesso!')
				this.$router.push({ name: this.redirectRouteName })
			} catch (error) {
				console.error(error)
				this.submitError =
					error.response?.data?.mensagem ||
					'Não foi possível salvar as alterações. Tente novamente.'
			} finally {
				this.isSubmitting = false
			}
		},
		async loadData() {
			this.loading = true
			this.loadError = ''

			try {
				const requests = [
					api.get(`/obra/${this.obraId}`, getAuthConfig()),
					api.get('/lista_generos_literarios'),
				]
				if (this.allowAuthorChange) {
					requests.push(api.get('/lista_autor'))
				}

				const [obraRes, generosRes, autoresRes] = await Promise.all(requests)
				this.obra = obraRes.data?.obra?.[0] || this.obra
				this.generos = generosRes.data?.generoLiterario || []
				if (autoresRes) {
					this.autores = autoresRes.data?.autor || []
				}
			} catch (error) {
				console.error(error)
				this.loadError = 'Não foi possível carregar os dados da obra.'
			} finally {
				this.loading = false
			}
		},
	},
	mounted() {
		this.loadData()
	},
}
</script>
