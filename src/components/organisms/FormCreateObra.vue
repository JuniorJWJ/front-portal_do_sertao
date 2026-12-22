<template>
	<section class="form-page" aria-labelledby="create-obra-title">
		<form class="form-card" novalidate @submit.prevent="onSubmit">
			<div>
				<p class="eyebrow">Administração</p>
				<h1 id="create-obra-title" class="page-title">Cadastrar obra</h1>
				<p class="muted">
					Cadastre uma obra em nome de um autor aprovado.
				</p>
			</div>

			<FormField
				id="nome"
				v-model.trim="form.nome"
				label="Nome da obra"
				:error="errors.nome"
			/>

			<FormField
				id="select_autor"
				v-model="form.autor"
				label="Autor"
				type="select"
				placeholder="Selecione o autor"
				:options="autores"
				:error="errors.autor"
			/>
			<FormField
				id="select_genero_literario"
				v-model="form.genero"
				label="Gênero literário"
				type="select"
				placeholder="Selecione o gênero"
				:options="generos"
				:error="errors.genero"
			/>

			<FileDropzone
				id="pdfFile"
				v-model="file"
				label="Arquivo PDF"
				accept="application/pdf"
				hint="Somente arquivos PDF."
				:error="errors.file"
				@update:model-value="errors.file = ''"
			/>
			<FileDropzone
				id="audioFile"
				v-model="audioFile"
				label="Arquivo de áudio (opcional)"
				accept="audio/*"
			/>
			<FormField
				id="endereco_video"
				v-model.trim="form.endereco_video"
				label="Link do vídeo do YouTube (opcional)"
				type="url"
				placeholder="https://www.youtube.com/watch?v=..."
				:error="errors.endereco_video"
			/>
			<TermsCheckbox v-model="form.autorizacao" :error="errors.autorizacao" />

			<p v-if="submitError" class="notice error" role="alert">
				{{ submitError }}
			</p>

			<SubmitButton
				:loading="isSubmitting"
				label="Cadastrar obra"
				loading-label="Enviando..."
			/>
		</form>
	</section>
</template>

<script>
import { api, getAuthConfig } from '../../services/api'
import { focusFirstInvalid } from '../../services/forms'
import { youtubeEmbedUrl } from '../../services/youtube'
import SubmitButton from '../atoms/SubmitButton.vue'
import FormField from '../molecules/FormField.vue'
import FileDropzone from '../molecules/FileDropzone.vue'
import TermsCheckbox from '../molecules/TermsCheckbox.vue'

export default {
	name: 'FormCreateObra',
	components: { FormField, FileDropzone, SubmitButton, TermsCheckbox },
	data() {
		return {
			form: {
				nome: '',
				autor: '',
				genero: '',
				endereco_video: '',
				autorizacao: false,
			},
			file: null,
			audioFile: null,
			autores: [],
			generos: [],
			errors: {},
			isSubmitting: false,
			submitError: '',
		}
	},
	methods: {
		validateForm() {
			const errors = {}

			if (!this.form.nome) errors.nome = 'Preencha o nome da obra.'
			if (!this.form.autor) errors.autor = 'Selecione o autor.'
			if (!this.form.genero) errors.genero = 'Selecione o gênero literário.'
			if (!this.file) errors.file = 'Adicione o arquivo PDF da obra.'
			if (!this.form.autorizacao) {
				errors.autorizacao = 'É necessário aceitar os termos para prosseguir.'
			}

			if (this.form.endereco_video && !youtubeEmbedUrl(this.form.endereco_video)) {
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
			formData.append('file', this.file)
			if (this.audioFile) {
				formData.append('audioFile', this.audioFile)
			}
			formData.append('endereco_video', this.form.endereco_video)
			formData.append('nome', this.form.nome)
			formData.append('select_autor', this.form.autor)
			formData.append('select_genero_literario', this.form.genero)

			this.isSubmitting = true

			try {
				await api.post('/create_obra', formData, getAuthConfig())
				this.$toast.success(
					'Obra cadastrada! Ela aparece em "Gerenciar obras" aguardando aprovação.'
				)
				this.$router.push({ name: 'ObraEditList' })
			} catch (error) {
				console.error(error)
				this.submitError =
					error.response?.data?.mensagem ||
					'Não foi possível cadastrar a obra. Tente novamente.'
			} finally {
				this.isSubmitting = false
			}
		},
		async getAutores() {
			try {
				const res = await api.get('/lista_autor')
				this.autores = res.data?.autor || []
			} catch (error) {
				console.error(error)
				this.autores = []
			}
		},
		async getGenerosLiterarios() {
			try {
				const res = await api.get('/lista_generos_literarios')
				this.generos = res.data?.generoLiterario || []
			} catch (error) {
				console.error(error)
				this.generos = []
			}
		},
	},
	mounted() {
		this.getAutores()
		this.getGenerosLiterarios()
	},
}
</script>
