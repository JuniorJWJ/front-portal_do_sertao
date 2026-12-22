<template>
	<AutorEditForm
		:autor-id="userId"
		redirect-route-name="AutorPerfilView"
		title="Editar perfil"
		eyebrow="Minha conta"
	/>
</template>

<script>
import { getCurrentUser } from '../services/auth'
import AutorEditForm from '../components/organisms/forms/AutorEditForm.vue'

// A rota exige login (meta.auth), então o token sempre existe aqui.
export default {
	name: 'AutorEditPerfilView',
	components: { AutorEditForm },
	data() {
		return { userId: getCurrentUser().id }
	},
}
</script>
