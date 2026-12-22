import axios from 'axios'
import router from '../router'
import { getToken, logout } from '../services/auth'
import { toast } from '../services/toast'

const api = axios.create({
	baseURL: (process.env.VUE_APP_API_URL || '').trim(),
})

// Sessão expirada/inválida: limpa o token e volta para o login uma única vez.
api.interceptors.response.use(
	(response) => response,
	(error) => {
		const isLogin = error.config?.url?.includes('/autor/log')
		if (error.response?.status === 401 && getToken() && !isLogin) {
			logout()
			toast.info('Sua sessão expirou. Faça login novamente.')
			router.push({ name: 'LogUserView' })
		}
		return Promise.reject(error)
	}
)

export default api
