<template>
	<ObraEditForm
		:obra-id="$route.params.id"
		redirect-route-name="MinhasObrasView"
	/>
</template>

<script>
import ObraEditForm from '../components/organisms/forms/ObraEditForm.vue'

export default {
	name: 'ObraEditByOwnerView',
	components: { ObraEditForm },
}
</script>
