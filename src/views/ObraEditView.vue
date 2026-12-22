<template>
	<ObraEditForm
		:obra-id="$route.params.id"
		redirect-route-name="ObraEditList"
		allow-author-change
	/>
</template>

<script>
import ObraEditForm from '../components/organisms/forms/ObraEditForm.vue'

export default {
	name: 'ObraEditView',
	components: { ObraEditForm },
}
</script>
