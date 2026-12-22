<template>
	<button type="submit" class="ui-button" :disabled="loading">
		<span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
		{{ loading ? loadingLabel : label }}
	</button>
</template>

<script>
/**
 * Átomo: botão de envio com estado de carregamento (Doherty: resposta
 * imediata ao clique; desabilita para evitar envio duplo).
 */
export default {
	name: 'SubmitButton',
	props: {
		loading: { type: Boolean, default: false },
		label: { type: String, default: 'Salvar' },
		loadingLabel: { type: String, default: 'Salvando...' },
	},
}
</script>
