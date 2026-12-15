/**
 * Configuração central do website modelo. Para adaptar a uma perfumaria real,
 * comece por aqui. Todos os valores são DEMONSTRATIVOS.
 */
export const site = {
  brand: 'ESSENCE',
  product: 'Nº 01',
  tagline: 'The Art of Scent',
  /** true exibe as marcações de website modelo. */
  demo: true,

  contact: {
    email: 'contato@suaempresa.com.br',
    phone: '(00) 0000-0000',
    hours: 'Atendimento com hora marcada (exemplo)',
    /**
     * URL que recebe POST JSON { name, email, interest, message }.
     * Vazio = o formulário valida os campos e avisa que o envio não está configurado.
     */
    formEndpoint: '',
  },

  social: [
    { label: 'Instagram', url: 'https://www.instagram.com/' },
    { label: 'Pinterest', url: 'https://www.pinterest.com/' },
  ],

  nav: [
    { label: 'A fragrância', href: '#fragrancia' },
    { label: 'Notas', href: '#notas' },
    { label: 'O frasco', href: '#frasco' },
    { label: 'Coleção', href: '#colecao' },
  ],

  developer: 'TIentrega',
  disclaimer:
    'Website modelo demonstrativo para empresas de perfumaria. Produtos, preços e informações apresentados são ilustrativos.',
} as const
