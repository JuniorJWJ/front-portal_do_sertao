import { createRouter, createWebHistory } from 'vue-router'
import { getCurrentUser } from '../services/auth'

const view = (name) => () => import(`../views/${name}.vue`)

// meta.auth: exige login | meta.admin: exige administrador
const routes = [
	{ path: '/', name: 'HomeView', component: view('HomeView'), meta: { title: 'Home' } },
	{
		path: '/log_user',
		name: 'LogUserView',
		component: view('LogUserView'),
		meta: { title: 'Login' },
	},
	{
		path: '/register_autor',
		name: 'AutorRegisterView',
		component: view('AutorRegisterView'),
		meta: { title: 'Registre-se' },
	},
	{
		path: '/list_autor',
		name: 'AutorView',
		component: view('AutorView'),
		meta: { title: 'Autores' },
	},
	{
		path: '/show_autor/:id',
		name: 'AutorShow',
		component: view('AutorShow'),
		meta: { title: 'Autor' },
	},
	{
		path: '/list_obra',
		name: 'ObraView',
		component: view('ObraView'),
		meta: { title: 'Obras' },
	},
	{
		path: '/show_obra/:id',
		name: 'ObraShow',
		component: view('ObraShow'),
		meta: { title: 'Obra' },
	},
	{
		path: '/sobre',
		name: 'SobreView',
		component: view('SobreView'),
		meta: { title: 'Sobre' },
	},
	{
		path: '/termos_de_uso',
		name: 'TermosDeUso',
		component: view('TermosDeUso'),
		meta: { title: 'Termos De Uso' },
	},
	{
		path: '/dados_autores',
		name: 'DadosAutores',
		component: view('DadosAutoresView'),
		meta: { title: 'Dados dos Autores' },
	},

	// Área do autor (login)
	{
		path: '/show_user',
		name: 'UserView',
		component: view('UserView'),
		meta: { title: 'Painel', auth: true },
	},
	{
		path: '/perfil',
		name: 'AutorPerfilView',
		component: view('AutorPerfilView'),
		meta: { title: 'Meu Perfil', auth: true },
	},
	{
		path: '/edit_perfil',
		name: 'AutorEditPerfilView',
		component: view('AutorEditPerfilView'),
		meta: { title: 'Editar Perfil', auth: true },
	},
	{
		path: '/register_obra',
		name: 'ObraRegisterView',
		component: view('ObraRegisterView'),
		meta: { title: 'Cadastrar Obra', auth: true },
	},
	{
		path: '/minhas_obras',
		name: 'MinhasObrasView',
		component: view('MinhasObrasView'),
		meta: { title: 'Minhas Obras', auth: true },
	},
	{
		path: '/edit_obra_autor/:id',
		name: 'ObraEditByOwnerView',
		component: view('ObraEditByOwnerView'),
		meta: { title: 'Alterar Obra', auth: true },
	},

	// Administração
	{
		path: '/edit_autor_list',
		name: 'AutorEditList',
		component: view('AutorEditList'),
		meta: { title: 'Gerenciar Autores', auth: true, admin: true },
	},
	{
		path: '/edit_autor/:id',
		name: 'AutorEditView',
		component: view('AutorEditView'),
		meta: { title: 'Alterar Autor', auth: true, admin: true },
	},
	{
		path: '/create_obra',
		name: 'ObraCreate',
		component: view('ObraCreate'),
		meta: { title: 'Cadastrar Obra', auth: true, admin: true },
	},
	{
		path: '/edit_obra_list',
		name: 'ObraEditList',
		component: view('ObraEditList'),
		meta: { title: 'Gerenciar Obras', auth: true, admin: true },
	},
	{
		path: '/edit_obra/:id',
		name: 'ObraEditView',
		component: view('ObraEditView'),
		meta: { title: 'Alterar Obra', auth: true, admin: true },
	},

	// Compatibilidade com links antigos
	{ path: '/create_autor', redirect: '/register_autor' },
	// Rota não encontrada: volta para a home
	{ path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
	history: createWebHistory(process.env.BASE_URL),
	routes,
	scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
	document.title = to.meta?.title
		? `${to.meta.title} | Portal do Sertão`
		: 'Portal do Sertão'

	const user = getCurrentUser()
	if (to.meta.auth && !user) {
		return { name: 'LogUserView', query: { redirect: to.fullPath } }
	}
	if (to.meta.admin && user?.adm !== 1) {
		return { name: 'UserView' }
	}
})

export default router
