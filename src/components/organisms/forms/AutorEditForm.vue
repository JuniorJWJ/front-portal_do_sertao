<template>
	<section class="form-page" aria-labelledby="autor-edit-title">
		<div v-if="loading" class="status-box">Carregando dados do autor...</div>
		<div v-else-if="loadError" class="status-box" role="alert">
			{{ loadError }}
		</div>

		<form v-else class="form-card" novalidate @submit.prevent="onSubmit">
			<div>
				<p class="eyebrow">{{ eyebrow }}</p>
				<h1 id="autor-edit-title" class="page-title">{{ title }}</h1>
			</div>

			<FormField
				id="nome"
				v-model.trim="autor.nome"
				label="Nome"
				autocomplete="name"
				:error="errors.nome"
			/>
			<FormField
				id="email"
				v-model.trim="autor.email"
				label="Email"
				type="email"
				autocomplete="email"
				:error="errors.email"
			/>
			<FormField id="profissao" v-model.trim="autor.profissao" label="Profissão" />
			<FormField
				id="biografia"
				v-model.trim="autor.biografia"
				label="Biografia"
				type="textarea"
				rows="4"
			/>
			<FormField
				id="select_cidade"
				v-model="autor.id_cidade"
				label="Cidade"
				type="select"
				placeholder="Selecione a cidade"
				:options="cidades"
			/>
			<FormField
				id="genero"
				v-model="autor.genero"
				label="Gênero"
				type="select"
				:options="GENEROS"
			/>
			<FormField
				id="cor_de_pele"
				v-model="autor.cor_de_pele"
				label="Cor/Raça"
				type="select"
				:options="CORES"
			/>

			<div v-if="autor.endereco_foto" class="field">
				<span>Foto atual</span>
				<img
					class="photo-preview"
					:src="autor.endereco_foto"
					:alt="`Foto atual de ${autor.nome}`"
				/>
			</div>

			<FileDropzone
				id="foto"
				v-model="file"
				label="Substituir foto (opcional)"
				accept="image/jpeg, image/pjpeg, image/png"
				hint="Envie uma nova imagem apenas se quiser substituir a atual."
			/>

			<p v-if="submitError" class="notice error" role="alert">
				{{ submitError }}
			</p>

			<SubmitButton :loading="isSubmitting" label="Salvar alterações" />
		</form>
	</section>
</template>

<script>
import { api, getAuthConfig } from '../../../services/api'
import { GENEROS, CORES, focusFirstInvalid } from '../../../services/forms'
import SubmitButton from '../../atoms/SubmitButton.vue'
import FormField from '../../molecules/FormField.vue'
import FileDropzone from '../../molecules/FileDropzone.vue'

export default {
	name: 'AutorEditForm',
	components: { FormField, FileDropzone, SubmitButton },
	props: {
		autorId: {
			type: [String, Number],
			required: true,
		},
		redirectRouteName: {
			type: String,
			required: true,
		},
		title: {
			type: String,
			default: 'Alterar autor',
		},
		eyebrow: {
			type: String,
			default: 'Edição',
		},
	},
	data() {
		return {
			GENEROS,
			CORES,
			autor: {
				nome: '',
				email: '',
				profissao: '',
				biografia: '',
				id_cidade: '',
				genero: '',
				cor_de_pele: '',
				endereco_foto: '',
			},
			cidades: [],
			file: null,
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

			if (!this.autor.nome) errors.nome = 'Nome é obrigatório.'
			if (!this.autor.email) {
				errors.email = 'E-mail é obrigatório.'
			} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.autor.email)) {
				errors.email = 'Informe um e-mail válido.'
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
			if (this.file) {
				formData.append('file', this.file)
			}
			formData.append('nome', this.autor.nome)
			formData.append('profissao', this.autor.profissao)
			formData.append('biografia', this.autor.biografia)
			formData.append('email', this.autor.email)
			formData.append('id_cidade', this.autor.id_cidade)
			formData.append('genero', this.autor.genero)
			formData.append('cor_de_pele', this.autor.cor_de_pele)

			this.isSubmitting = true

			try {
				await api.put(
					`/autor/update/${this.autorId}`,
					formData,
					getAuthConfig()
				)
				this.$toast.success('Perfil atualizado com sucesso!')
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
				const [autorRes, cidadesRes] = await Promise.all([
					api.get(`/autor/${this.autorId}`, getAuthConfig()),
					api.get('/lista_cidade'),
				])
				this.autor = autorRes.data?.autor?.[0] || this.autor
				this.cidades = cidadesRes.data?.cidade || []
			} catch (error) {
				console.error(error)
				this.loadError = 'Não foi possível carregar os dados do autor.'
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

<style scoped>
.photo-preview {
	width: 84px;
	height: 84px;
	border-radius: 999px;
	object-fit: cover;
	border: 1px solid var(--color-border);
}
</style>
