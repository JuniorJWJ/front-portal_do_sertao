import jwtDecode from 'jwt-decode'

export function getToken() {
	return localStorage.getItem('token')
}

/** Usuário do token atual, ou null se ausente, inválido ou expirado. */
export function getCurrentUser() {
	const token = getToken()
	if (!token) return null

	try {
		const user = jwtDecode(token)
		if (user.exp && user.exp * 1000 <= Date.now()) {
			localStorage.removeItem('token')
			return null
		}
		return user
	} catch (error) {
		localStorage.removeItem('token')
		return null
	}
}

export function isAdmin() {
	return getCurrentUser()?.adm === 1
}

/** Header Bearer apenas com token válido (expirado é descartado). */
export function authHeader() {
	return getCurrentUser() ? { authorization: `Bearer ${getToken()}` } : {}
}

export function logout() {
	localStorage.removeItem('token')
}
