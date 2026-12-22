<template>
	<label class="search-field" :for="id">
		<span>{{ label }}</span>
		<span class="input-icon-wrap">
			<AppIcon class="leading-icon" name="search" :size="18" />
			<input
				:id="id"
				class="form-control has-leading-icon"
				type="search"
				:value="modelValue"
				:placeholder="placeholder"
				@input="$emit('update:modelValue', $event.target.value)"
			/>
		</span>
	</label>
</template>

<script>
import AppIcon from '../atoms/AppIcon.vue'

/** Molécula: campo de busca com ícone. Uso: <SearchField id="q" v-model="query" label="Buscar obra" /> */
export default {
	name: 'SearchField',
	components: { AppIcon },
	props: {
		modelValue: { type: String, default: '' },
		id: { type: String, required: true },
		label: { type: String, required: true },
		placeholder: { type: String, default: '' },
	},
	emits: ['update:modelValue'],
}
</script>

<style scoped>
.search-field {
	display: grid;
	gap: var(--space-2);
	color: var(--color-muted);
	font-weight: 700;
}
</style>
