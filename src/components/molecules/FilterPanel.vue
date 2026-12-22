<template>
	<aside class="filter-panel" :aria-label="`Filtro por ${title.toLowerCase()}`">
		<h2>{{ title }}</h2>
		<button
			type="button"
			class="filter-option"
			:class="{ active: modelValue === '' }"
			:aria-pressed="modelValue === ''"
			@click="$emit('update:modelValue', '')"
		>
			{{ allLabel }}
		</button>
		<button
			v-for="option in options"
			:key="option.id"
			type="button"
			class="filter-option"
			:class="{ active: modelValue === option.id }"
			:aria-pressed="modelValue === option.id"
			@click="$emit('update:modelValue', modelValue === option.id ? '' : option.id)"
		>
			{{ option.nome }}
		</button>
	</aside>
</template>

<script>
/**
 * Molécula: lista de filtros de seleção única (botões com aria-pressed).
 * Clicar na opção ativa volta para "todos".
 * Uso: <FilterPanel v-model="cidadeId" title="Cidades" all-label="Todas" :options="cidades" />
 */
export default {
	name: 'FilterPanel',
	props: {
		modelValue: { type: [String, Number], default: '' },
		title: { type: String, required: true },
		allLabel: { type: String, default: 'Todos' },
		options: { type: Array, default: () => [] },
	},
	emits: ['update:modelValue'],
}
</script>

<style scoped>
.filter-panel {
	position: sticky;
	top: 112px;
	display: grid;
	gap: var(--space-2);
	padding: var(--space-3);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-md);
	background: var(--color-surface-muted);
}

.filter-panel h2 {
	margin: 0 0 var(--space-2);
	font-size: 0.9rem;
	color: var(--color-muted);
	text-transform: uppercase;
}

.filter-option {
	width: 100%;
	min-height: 44px;
	padding: 0.55rem 0.7rem;
	border: 0;
	border-radius: var(--radius-sm);
	background: transparent;
	color: var(--color-text);
	text-align: left;
	cursor: pointer;
}

.filter-option:hover,
.filter-option.active {
	background: var(--color-surface);
	color: var(--color-primary-strong);
	box-shadow: var(--shadow-sm);
}

@media (max-width: 820px) {
	.filter-panel {
		position: static;
		display: flex;
		overflow-x: auto;
	}

	.filter-panel h2 {
		display: none;
	}

	.filter-option {
		flex: 0 0 auto;
		width: auto;
	}
}
</style>
