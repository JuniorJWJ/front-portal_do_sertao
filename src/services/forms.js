// Opções fixas dos formulários de autor (iguais no cadastro e na edição).
export const GENEROS = ['Masculino', 'Feminino', 'Prefiro não informar']
export const CORES = ['Branca', 'Preta', 'Parda', 'Amarela', 'Indígena']

/** Após envio com erros, leva o foco ao primeiro campo inválido. */
export function focusFirstInvalid() {
	document.querySelector('[aria-invalid="true"]')?.focus()
}
