/**
 * Converte qualquer link do YouTube (watch?v=, youtu.be/, shorts/, embed/)
 * em URL de embed. Retorna '' quando não é um vídeo do YouTube.
 */
export function youtubeEmbedUrl(url) {
	try {
		const parsed = new URL(url)
		if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(parsed.hostname)) return ''
		let videoId = ''
		if (parsed.hostname.endsWith('youtu.be')) {
			videoId = parsed.pathname.slice(1).split('/')[0]
		} else if (parsed.searchParams.get('v')) {
			videoId = parsed.searchParams.get('v')
		} else {
			const match = parsed.pathname.match(/\/(shorts|embed)\/([^/]+)/)
			videoId = match ? match[2] : ''
		}
		return videoId ? `https://www.youtube.com/embed/${videoId}` : ''
	} catch {
		return ''
	}
}

/** Minúsculas sem acentos: "Sertão" e "sertao" passam a casar na busca. */
export function normalizeText(text) {
	return String(text || '')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
}
