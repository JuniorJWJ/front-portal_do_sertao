<template>
	<section class="form-page" aria-labelledby="create-autor-title">
		<form class="form-card" novalidate @submit.prevent="onSubmit">
			<div>
				<p class="eyebrow">Cadastro</p>
				<h1 id="create-autor-title" class="page-title">Registrar autor</h1>
				<p class="muted">
					Todos os campos são obrigatórios. O cadastro passa por aprovação
					antes de ser publicado.
				</p>
			</div>

			<fieldset>
				<legend>1. Acesso</legend>
				<FormField
					id="email"
					v-model.trim="form.email"
					label="Email"
					type="email"
					icon="mail"
					autocomplete="email"
					:error="errors.email"
				/>
				<PasswordField
					id="password"
					v-model="form.password"
					autocomplete="new-password"
					:error="errors.password"
				/>
				<PasswordField
					id="confirmpassword"
					v-model="form.confirmpassword"
					label="Confirmar senha"
					name="confirmpassword"
					autocomplete="new-password"
					:error="errors.confirmpassword"
				/>
			</fieldset>

			<fieldset>
				<legend>2. Sobre você</legend>
				<FormField
					id="nome"
					v-model.trim="form.nome"
					label="Nome"
					autocomplete="name"
					:error="errors.nome"
				/>
				<FormField
					id="profissao"
					v-model.trim="form.profissao"
					label="Profissão"
					:error="errors.profissao"
				/>
				<FormField
					id="biografia"
					v-model.trim="form.biografia"
					label="Biografia"
					type="textarea"
					rows="4"
					:error="errors.biografia"
				/>
				<FormField
					id="select_cidade"
					v-model="form.cidade"
					label="Cidade"
					type="select"
					placeholder="Selecione a cidade"
					:options="cidades"
					:error="errors.cidade"
				/>
				<FormField
					id="genero"
					v-model="form.genero"
					label="Gênero"
					type="select"
					:options="GENEROS"
					:error="errors.genero"
				/>
				<FormField
					id="cor_de_pele"
					v-model="form.cor_de_pele"
					label="Cor/Raça"
					type="select"
					:options="CORES"
					:error="errors.cor_de_pele"
				/>
			</fieldset>

			<fieldset>
				<legend>3. Foto e termos</legend>
				<FileDropzone
					id="foto"
					v-model="file"
					label="Foto de perfil"
					accept="image/jpeg, image/pjpeg, image/png"
					hint="Somente imagens JPEG ou PNG."
					:error="errors.file"
					@update:model-value="errors.file = ''"
				/>
				<TermsCheckbox v-model="form.autorizacao" :error="errors.autorizacao" />
			</fieldset>

			<p v-if="submitError" class="notice error" role="alert">
				{{ submitError }}
			</p>

			<SubmitButton
				:loading="isSubmitting"
				label="Enviar cadastro"
				loading-label="Enviando..."
			/>

			<p class="form-footer">
				Já tem conta? <router-link to="/log_user">Entrar</router-link>
			</p>
		</form>
	</section>
</template>

<script>
import { api } from '../../services/api'
import { GENEROS, CORES, focusFirstInvalid } from '../../services/forms'
import SubmitButton from '../atoms/SubmitButton.vue'
import FormField from '../molecules/FormField.vue'
import PasswordField from '../molecules/PasswordField.vue'
import FileDropzone from '../molecules/FileDropzone.vue'
import TermsCheckbox from '../molecules/TermsCheckbox.vue'

export default {
	name: 'FormCreateAutor',
	components: { FormField, PasswordField, FileDropzone, SubmitButton, TermsCheckbox },
	data() {
		return {
			GENEROS,
			CORES,
			form: {
				email: '',
				password: '',
				confirmpassword: '',
				nome: '',
				profissao: '',
				biografia: '',
				cidade: '',
				genero: '',
				cor_de_pele: '',
				autorizacao: false,
			},
			file: null,
			cidades: [],
			errors: {},
			isSubmitting: false,
			submitError: '',
		}
	},
	methods: {
		validateForm() {
			const errors = {}
			const { form } = this

			if (!form.email) {
				errors.email = 'E-mail é obrigatório.'
			} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
				errors.email = 'Informe um e-mail válido.'
			}
			if (!form.password) {
				errors.password = 'Senha é obrigatória.'
			} else if (form.password.length < 8) {
				errors.password = 'A senha deve ter ao menos 8 caracteres.'
			}
			if (!form.confirmpassword) {
				errors.confirmpassword = 'Confirmação de senha é obrigatória.'
			} else if (form.password !== form.confirmpassword) {
				errors.confirmpassword = 'As senhas não coincidem.'
			}
			if (!form.nome) errors.nome = 'Nome é obrigatório.'
			if (!form.profissao) errors.profissao = 'Profissão é obrigatória.'
			if (!form.biografia) errors.biografia = 'Biografia é obrigatória.'
			if (!form.cidade) errors.cidade = 'Cidade é obrigatória.'
			if (!form.genero) errors.genero = 'Gênero é obrigatório.'
			if (!form.cor_de_pele) errors.cor_de_pele = 'Cor/Raça é obrigatória.'
			if (!this.file) errors.file = 'Foto é obrigatória.'
			if (!form.autorizacao) {
				errors.autorizacao = 'É necessário aceitar os termos para prosseguir.'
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
			formData.append('nome', this.form.nome)
			formData.append('profissao', this.form.profissao)
			formData.append('biografia', this.form.biografia)
			formData.append('email', this.form.email)
			formData.append('password', this.form.password)
			formData.append('id_cidade', this.form.cidade)
			formData.append('genero', this.form.genero)
			formData.append('cor_de_pele', this.form.cor_de_pele)

			this.isSubmitting = true

			try {
				await api.post('/create_autor', formData)
				this.$toast.success(
					'Cadastro enviado! Você poderá entrar assim que um administrador aprovar seu registro.',
					7000
				)
				this.$router.push({ name: 'HomeView' })
			} catch (error) {
				console.error(error)
				this.submitError =
					error.response?.data?.mensagem ||
					'Não foi possível enviar o cadastro. Tente novamente.'
			} finally {
				this.isSubmitting = false
			}
		},
		async getCidades() {
			try {
				const res = await api.get('/lista_cidade')
				this.cidades = res.data?.cidade || []
			} catch (error) {
				console.error(error)
				this.cidades = []
			}
		},
	},
	mounted() {
		this.getCidades()
	},
}
</script>
