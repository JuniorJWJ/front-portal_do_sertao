<template>
	<div class="field">
		<p class="field-hint">
			Ao marcar a opção abaixo, declaro que li e aceito os
			<router-link to="/termos_de_uso">termos de uso</router-link>
			do site, que incluem a autorização para o uso de minha imagem em
			materiais de comunicação vinculados ao IFBA e outras plataformas.
		</p>
		<label class="check-field" :for="id">
			<input
				:id="id"
				type="checkbox"
				:checked="modelValue"
				:aria-invalid="Boolean(error)"
				:aria-describedby="error ? errorId : undefined"
				@change="$emit('update:modelValue', $event.target.checked)"
			/>
			<span>Declaro que li e aceito os termos de uso</span>
		</label>
		<p v-if="error" :id="errorId" class="field-error">{{ error }}</p>
	</div>
</template>

<script>
/**
 * Molécula: aceite dos termos de uso, igual em todos os formulários.
 * Uso: <TermsCheckbox v-model="form.autorizacao" :error="errors.autorizacao" />
 */
export default {
	name: 'TermsCheckbox',
	props: {
		modelValue: { type: Boolean, default: false },
		id: { type: String, default: 'autorizacao' },
		error: { type: String, default: '' },
	},
	emits: ['update:modelValue'],
	computed: {
		errorId() {
			return `${this.id}-error`
		},
	},
}
</script>
