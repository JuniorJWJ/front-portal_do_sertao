<template>
	<div class="app-shell">
		<NavbarNav />
		<main class="app-content" id="conteudo-principal">
			<router-view />
		</main>
		<FooterFoot />
		<ToastNotification />
	</div>
</template>

<script>
import NavbarNav from './components/organisms/NavbarNav.vue'
import FooterFoot from './components/organisms/FooterFoot.vue'
import ToastNotification from './components/molecules/ToastNotification.vue'
import { getCurrentUser } from './services/auth'
import { api, getAuthConfig } from './services/api'

export default {
	name: 'App',
	components: {
		NavbarNav,
		FooterFoot,
		ToastNotification,
	},
	mounted() {
		// Confirma a sessão no servidor: token revogado/inválido cai no
		// interceptor (401) e o usuário é deslogado.
		if (getCurrentUser()) {
			api.get('/profile/autor', getAuthConfig()).catch(() => {})
		}
	},
}
</script>

<style></style>
