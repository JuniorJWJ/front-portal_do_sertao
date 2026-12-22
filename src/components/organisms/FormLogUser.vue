<template>
	<section class="login-page" aria-labelledby="login-title">
		<form class="login-card" novalidate @submit.prevent="logUser">
			<div>
				<p class="eyebrow">Acesso</p>
				<h1 id="login-title" class="page-title">Entrar no Portal</h1>
				<p class="muted">Use sua conta aprovada para gerenciar perfil e obras.</p>
			</div>

			<FormField
				id="login"
				v-model.trim="email"
				label="Email"
				type="email"
				name="email"
				icon="mail"
				autocomplete="email"
			/>

			<PasswordField
				id="password"
				v-model="password"
				autocomplete="current-password"
			/>

			<p v-if="errorMessage" class="notice error" role="alert">
				{{ errorMessage }}
			</p>

			<SubmitButton
				:loading="isSubmitting"
				label="Entrar"
				loading-label="Entrando..."
			/>

			<p class="form-footer">
				Ainda não tem conta?
				<router-link to="/register_autor">Cadastre-se como autor</router-link>
			</p>
		</form>
	</section>
</template>

<script>
import { getCurrentUser } from '../../services/auth'
import { api } from '../../services/api'
import SubmitButton from '../atoms/SubmitButton.vue'
import FormField from '../molecules/FormField.vue'
import PasswordField from '../molecules/PasswordField.vue'

export default {
	name: 'FormLogUser',
	components: { FormField, PasswordField, SubmitButton },
	mounted() {
		if (getCurrentUser()) {
			this.goAfterLogin()
		}
	},
	data() {
		return {
			email: '',
			password: '',
			errorMessage: '',
			isSubmitting: false,
		}
	},
	methods: {
		/** Volta para a página que exigiu login, se houver. */
		goAfterLogin() {
			const redirect = this.$route.query.redirect
			if (typeof redirect === 'string' && /^\/(?!\/)/.test(redirect)) {
				this.$router.replace(redirect)
				return
			}
			this.$router.replace({ name: 'UserView' })
		},
		async logUser() {
			this.errorMessage = ''

			if (!this.email || !this.password) {
				this.errorMessage = 'Informe email e senha para continuar.'
				return
			}

			this.isSubmitting = true

			try {
				const { data } = await api.post('/autor/log', {
					email: this.email,
					password: this.password,
				})
				const tokenjwt = data.token

				if (tokenjwt) {
					localStorage.setItem('token', tokenjwt)
					this.goAfterLogin()
					return
				}

				this.errorMessage =
					data.mensagem || 'Falha ao efetuar login. Verifique suas credenciais.'
			} catch (error) {
				console.error(error)
				this.errorMessage =
					error.response?.data?.mensagem ||
					'Falha ao efetuar login. Verifique suas credenciais.'
			} finally {
				this.isSubmitting = false
			}
		},
	},
}
</script>

<style scoped>
.login-page {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	place-items: center;
	min-height: 58vh;
}

.login-card {
	width: min(100%, 430px);
	display: grid;
	gap: var(--space-4);
	padding: clamp(1.25rem, 4vw, 2rem);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-lg);
	background: var(--color-surface);
	box-shadow: var(--shadow-md);
}

</style>
