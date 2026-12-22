<template>
	<label class="field" :for="id">
		<span>{{ label }}</span>

		<select
			v-if="type === 'select'"
			:id="id"
			class="form-select"
			:name="name || id"
			:value="modelValue"
			v-bind="$attrs"
			:aria-invalid="Boolean(error)"
			:aria-describedby="error ? errorId : undefined"
			@change="emitValue($event.target.value)"
		>
			<option disabled value="">{{ placeholder || 'Selecione' }}</option>
			<slot>
				<option
					v-for="option in options"
					:key="optionValue(option)"
					:value="optionValue(option)"
				>
					{{ optionLabel(option) }}
				</option>
			</slot>
		</select>

		<textarea
			v-else-if="type === 'textarea'"
			:id="id"
			class="form-control"
			:name="name || id"
			:value="modelValue"
			:placeholder="placeholder"
			v-bind="$attrs"
			:aria-invalid="Boolean(error)"
			:aria-describedby="error ? errorId : undefined"
			@input="emitValue($event.target.value)"
		></textarea>

		<span v-else class="input-icon-wrap">
			<AppIcon v-if="icon" class="leading-icon" :name="icon" :size="18" />
			<input
				:id="id"
				:type="type"
				class="form-control"
				:class="{ 'has-leading-icon': icon }"
				:name="name || id"
				:value="modelValue"
				:placeholder="placeholder"
				v-bind="$attrs"
				:aria-invalid="Boolean(error)"
				:aria-describedby="error ? errorId : undefined"
				@input="emitValue($event.target.value)"
			/>
		</span>

		<p v-if="error" :id="errorId" class="field-error">{{ error }}</p>
	</label>
</template>

<script>
import AppIcon from '../atoms/AppIcon.vue'

/**
 * Molécula: rótulo + controle (input, textarea ou select) + mensagem de erro,
 * com os atributos ARIA ligados. Atributos extras (autocomplete, rows, ...)
 * caem direto no controle.
 * Uso: <FormField id="email" v-model.trim="form.email" label="Email" type="email" icon="mail" :error="errors.email" />
 *      <FormField id="cidade" v-model="form.cidade" label="Cidade" type="select" :options="cidades" option-value="id" option-label="nome" />
 */
export default {
	name: 'FormField',
	components: { AppIcon },
	inheritAttrs: false,
	props: {
		modelValue: { type: [String, Number], default: '' },
		modelModifiers: { type: Object, default: () => ({}) },
		id: { type: String, required: true },
		label: { type: String, required: true },
		type: { type: String, default: 'text' },
		name: { type: String, default: '' },
		placeholder: { type: String, default: '' },
		icon: { type: String, default: '' },
		error: { type: String, default: '' },
		options: { type: Array, default: () => [] },
		optionValue: {
			type: Function,
			default: (option) => (option && typeof option === 'object' ? option.id : option),
		},
		optionLabel: {
			type: Function,
			default: (option) => (option && typeof option === 'object' ? option.nome : option),
		},
	},
	emits: ['update:modelValue'],
	computed: {
		errorId() {
			return `${this.id}-error`
		},
	},
	methods: {
		emitValue(value) {
			this.$emit(
				'update:modelValue',
				this.modelModifiers.trim && typeof value === 'string' ? value.trim() : value
			)
		},
	},
}
</script>
