import { ProjectWork, GalleryItem, CreativeStep, SocialChannel, TeamMember } from '../types';

export const STUDIO_INFO = {
  name: 'TOMOSHI WORKS',
  kanji: '灯し', // "Tomoshi" (to illuminate, torch/light)
  sealText: '灯',
  realName: 'Josué Rodrigues',
  institution: 'FATEC Jaú',
  bioLine1: 'Josué Rodrigues — Formado pela FATEC Jaú',
  bioLine2: 'Apaixonado por animes, mangás, tecnologia e cultura japonesa. 🎌💻',
  tagline: 'Histórias que ganham vida através da arte.',
  heroDescription:
    'Um universo criativo dedicado a mangás, animes, ilustrações e histórias originais. Conheça as obras, personagens e acompanhe o lançamento oficial de A Última Lâmina — Sombras do Sangue.',
  aboutTitle: 'Sobre a Tomoshi Works',
  aboutText:
    'A Tomoshi Works é uma identidade artística voltada à criação de histórias originais, mangás, ilustrações e conteúdos relacionados à cultura dos animes. Seu objetivo é desenvolver universos, personagens e narrativas que despertem emoção e imaginação.',
  creator: 'Tomoshi Works',
  creatorImage: '/assets/aistudio/foto_de_perfil_7a626215.jpeg',
  area: 'Mangás, animes e criação de histórias',
  identity: 'Estúdio criativo independente',
  footerQuote: 'Um universo de histórias, arte e imaginação.',
  copyright: '© 2026 Tomoshi Works. Todos os direitos reservados.',
};

export const OPENING_VIDEOS = [
  {
    id: 'complete',
    label: 'Abertura Completa (Sem Cortes)',
    shortLabel: 'Completa',
    src: '/assets/aistudio/abertura_completa_ultima_lamina.mp4?v=6',
    poster: '/assets/aistudio/abertura_poster.jpg?v=6',
    downloadName: 'Abertura-Completa-A-Ultima-Lamina-Sombras-do-Sangue.mp4',
    description:
      'Videoclipe completo e sem cortes (1:07): mantém toda a abertura inicial com a capa oficial da HQ, animação completa, apresentação dos personagens e prossegue com cenas da saga até o encerramento da música.',
    isPortrait: false,
  },
] as const;

export const MAIN_PROJECT: ProjectWork = {
  id: 'ultima-lamina-sombras-do-sangue',
  title: 'A Última Lâmina — Sombras do Sangue',
  japaneseTitle: '最後の刃 — 血の影',
  tagline: 'Uma fantasia sombria sobre amor, legado e destino.',
  synopsis:
    'Há milênios, a guerra contra o Dragão Primordial deu origem à Dark Sword: uma espada amaldiçoada cujo poder consome a alma de quem a empunha. A maldição persegue uma linhagem de guerreiros. Quando a vila de Hayato é atacada em busca desse sangue, Yuuto e Stella perdem suas famílias e encontram apoio um no outro. Crescem juntos, unidos pelo afeto e pela promessa de lutar lado a lado. Ao descobrirem a lenda da espada, partem rumo ao norte de Britânia para buscar a Última Lâmina — conscientes de que seu poder pode cobrar um preço terrível. Uma fantasia sombria sobre amor, legado e destino.',
  coverImage: '/assets/manga/page_01.webp',
  bannerImage: '/assets/manga/page_09.webp',
  amazonUrl: 'https://www.amazon.com.br/s?k=A+%C3%9Altima+L%C3%A2mina+Sombras+do+Sangue',
  genre: ['Dark Fantasy', 'Ação', 'Romance', 'Sobrenatural'],
  status: 'Obra Principal',
  characters: [
    {
      id: 'yuuto',
      name: 'Yuuto (ユット)',
      role: 'Protagonista · Portador da Vontade & Guerreiro do Brasão Vermelho',
      japaneseName: '白き鎧の戦士',
      description:
        'Jovem guerreiro determinado de cabelos pretos e armadura prateada com brasão vermelho no peito. Tendo perdido tudo no ataque à vila de Hayato, encontrou na união com Stella a coragem para continuar. Cresceram juntos, unidos pelo afeto e pela promessa de lutar lado a lado até o norte de Britânia.',
      imageUrl: '/assets/manga/char_yutto_sombras.webp',
      traits: ['Armadura prateada cerimonial', 'Escudo vermelho no peito', 'Juramento de noivado e lealdade', 'Sobrevivente da vila de Hayato'],
    },
    {
      id: 'stella',
      name: 'Stella (ステラ)',
      role: 'Companheira Inseparável & Guerreira · Noiva de Yuuto',
      japaneseName: '赤髪の騎士',
      description:
        'Espadachim corajosa de longos cabelos ruivos em rabo de cavalo e armadura de batalha. Enfrentou a dor das cinzas familiares na vila de Hayato e encontrou em Yuuto seu alicerce inabalável. Apaixonada e destemida, caminha ao lado dele rumo ao norte de Britânia em busca da Última Lâmina.',
      imageUrl: '/assets/manga/char_stella_sombras.webp',
      traits: ['Longos cabelos ruivos em rabo de cavalo', 'Habilidade com a espada', 'Amor e bravura incondicional', 'Promessa de lutar lado a lado'],
    },
    {
      id: 'dark-knight',
      name: 'O Cavaleiro das Sombras (Dark Knight)',
      role: 'Antagonista Colossal · O Carrasco Ancestral',
      japaneseName: '闇の巨翼騎士',
      description:
        'Guerreiro colossal trajando armadura negra demoníaca com olhos incandescentes em azul místico. Persegue a linhagem ancestral do sangue do dragão e proclama com fúria implacável: "Vocês não passarão da sombra de seus ancestrais. Eu reclamo este sangue para mim!"',
      imageUrl: '/assets/manga/char_dark_knight.webp',
      traits: ['Armadura negra demoníaca', 'Chifres pontiagudos de dragão', 'Poder do fogo primordial azul'],
    },
    {
      id: 'ferreiro',
      name: 'O Ferreiro Ancestral',
      role: 'Artífice Místico · Forjador da Dark Sword',
      japaneseName: '太古の鍛冶師',
      description:
        'Mestre forjador dos tempos primordiais. Após a guerra ancestral contra o Dragão Primordial, utilizou as cinzas e restos do monstro em chamas azuis para moldar a lendária Dark Sword, gravando a sina que consome a alma de qualquer portador.',
      imageUrl: '/assets/manga/char_ferreiro.webp',
      traits: ['Forjador primordial', 'Chamas azuis místicas', 'Criador da Dark Sword'],
    },
  ],
  pages: [
    {
      id: 'p01',
      pageNumber: 1,
      title: 'Capa Oficial — A Última Lâmina: Sombras do Sangue',
      imageUrl: '/assets/manga/page_01.webp',
      description: 'Capa oficial com Tomoshi Works, o Cavaleiro das Sombras, Stella, Yutto e o criador Tomoshi.',
    },
    {
      id: 'p02',
      pageNumber: 2,
      title: 'Direitos Autorais & Nota Editorial',
      imageUrl: '/assets/manga/page_02.webp',
      description: '© 2026 Tomoshi Works. Todos os direitos reservados. Edição independente.',
    },
    {
      id: 'p03',
      pageNumber: 3,
      title: 'Créditos Oficiais — História Ilustrada',
      imageUrl: '/assets/manga/page_03.webp',
      description: 'A Última Lâmina - Sombras do Sangue. Tomoshi Works. História ilustrada.',
    },
    {
      id: 'p04',
      pageNumber: 4,
      title: 'Dedicatória aos Leitores',
      imageUrl: '/assets/manga/page_04.webp',
      description: 'Aos leitores que acompanham histórias de fantasia, aventura e emoção.',
    },
    {
      id: 'p05',
      pageNumber: 5,
      title: 'Apresentação da Obra',
      imageUrl: '/assets/manga/page_05.webp',
      description: 'Uma espada ligada a uma antiga maldição coloca uma linhagem diante de perdas, perseguição e destino.',
    },
    {
      id: 'p06',
      pageNumber: 6,
      title: 'Sobre a Tomoshi Works',
      imageUrl: '/assets/manga/page_06.webp',
      description: 'Tomoshi Works é o nome editorial creditado nesta publicação independente.',
    },
    {
      id: 'p07',
      pageNumber: 7,
      title: 'Agradecimentos',
      imageUrl: '/assets/manga/page_07.webp',
      description: 'Obrigado a todos que dedicam seu tempo à leitura e ao apoio a histórias independentes.',
    },
    {
      id: 'p08',
      pageNumber: 8,
      title: 'Abertura — Sombras do Sangue',
      imageUrl: '/assets/manga/page_08.webp',
      description: 'Apresentação do título e início da narrativa de fantasia sombria.',
    },
    {
      id: 'p09',
      pageNumber: 9,
      title: 'Arte Panorâmica — As Sombras do Sangue',
      imageUrl: '/assets/manga/page_09.webp',
      description: 'Ilustração colorida de impacto: o Cavaleiro das Sombras reluzindo ao fundo com Yutto e Stella.',
    },
    {
      id: 'p10',
      pageNumber: 10,
      title: 'Prólogo: A Guerra do Dragão Primordial',
      imageUrl: '/assets/manga/page_10.webp',
      description: 'Há milênios, uma guerra contra o Dragão Primordial marcou o mundo com fogo e sangue.',
    },
    {
      id: 'p11',
      pageNumber: 11,
      title: 'A Forja da Dark Sword',
      imageUrl: '/assets/manga/page_11.webp',
      description: 'Das cinzas do monstro nasceu uma espada... A Dark Sword.',
    },
    {
      id: 'p12',
      pageNumber: 12,
      title: 'A Maldição do Portador',
      imageUrl: '/assets/manga/page_12.webp',
      description: 'Se ninguém possuir este poder... que ele consuma o portador até o fim.',
    },
    {
      id: 'p13',
      pageNumber: 13,
      title: 'O Ataque: "Eles Vieram Pelo Sangue!"',
      imageUrl: '/assets/manga/page_13.webp',
      description: 'As chamas consomem a vila enquanto os habitantes fogem do massacre incompreendido.',
    },
    {
      id: 'p14',
      pageNumber: 14,
      title: 'O Confronto com o Cavaleiro das Trevas',
      imageUrl: '/assets/manga/page_14.webp',
      description: 'Vocês não passarão da sombra de seus ancestrais. Eu reclamo este sangue para mim!',
    },
    {
      id: 'p15',
      pageNumber: 15,
      title: 'O Dia da Tragédia',
      imageUrl: '/assets/manga/page_15.webp',
      description: 'No mesmo dia, duas famílias foram consumidas pela tragédia diante das cinzas.',
    },
    {
      id: 'p16',
      pageNumber: 16,
      title: 'O Voto: "Vamos Ficar Sozinhos Juntos"',
      imageUrl: '/assets/manga/page_16.webp',
      description: 'Yutto estende a mão a Stella em meio às ruínas: o início do elo inquebrável.',
    },
    {
      id: 'p17',
      pageNumber: 17,
      title: 'Juramento: "Vou Lutar ao Seu Lado"',
      imageUrl: '/assets/manga/page_17.webp',
      description: 'Treinamento conjunto ao pôr do sol com espadas de madeira e juramento mútuo.',
    },
    {
      id: 'p18',
      pageNumber: 18,
      title: 'A Confissão de Stella',
      imageUrl: '/assets/manga/page_18.webp',
      description: 'Eu sempre te amei, desde quando éramos crianças.',
    },
    {
      id: 'p19',
      pageNumber: 19,
      title: 'A Promessa de Noivado',
      imageUrl: '/assets/manga/page_19.webp',
      description: 'Então vamos nos tornar noivos: as mãos unidas sob a luz das lamparinas.',
    },
    {
      id: 'p20',
      pageNumber: 20,
      title: 'A Lenda na Taverna',
      imageUrl: '/assets/manga/page_20.webp',
      description: 'Reza a lenda que quem a erguer terá o poder de um herói.',
    },
    {
      id: 'p21',
      pageNumber: 21,
      title: 'A Lâmina Sob a Lua Cheia',
      imageUrl: '/assets/manga/page_21.webp',
      description: 'Se essa lâmina existe, ela será o símbolo do nosso amor.',
    },
    {
      id: 'p22',
      pageNumber: 22,
      title: 'O Preço da Alma',
      imageUrl: '/assets/manga/page_22.webp',
      description: 'Mas também dizem... que ela devora a alma de quem a empunhar.',
    },
    {
      id: 'p23',
      pageNumber: 23,
      title: 'O Início da Grande Jornada',
      imageUrl: '/assets/manga/page_23.webp',
      description: 'Assim começou a jornada... A busca pela lendária lâmina e a coragem contra o destino.',
    },
  ],
};

export const FUTURE_PROJECTS: Array<{
  id: string;
  title: string;
  japaneseTitle: string;
  category: string;
  description: string;
  stage: string;
  accentColor: string;
}> = [
  {
    id: 'ultima-lamina-amor',
    title: 'A Última Lâmina do Amor',
    japaneseTitle: '最後の愛の刃',
    category: 'Projeto Futuro · Sequência & Spin-off Romântico',
    description:
      'A sequência oficial e spin-off da jornada de Yutto e Stella. Na busca pela lâmina como símbolo de seu afeto, eles colocam à prova se o amor verdadeiro é capaz de purificar o poder devorador de almas e triunfar sobre as sombras da maldição ancestral.',
    stage: 'Planejamento de Roteiro & Universo',
    accentColor: 'from-rose-950/40 to-slate-900',
  },
  {
    id: 'ultima-lamina-t2',
    title: 'A Última Lâmina — Temporada 2: O Despertar da Maldição',
    japaneseTitle: '最後の刃 — シーズン2: 呪いの覚醒',
    category: 'Temporada 2 · Em Desenvolvimento',
    description:
      'A continuidade direta após o confronto com os emissários do Cavaleiro das Trevas. Batalhas em escala ampliada, revelação dos clãs forjadores ancestrais e o aprofundamento nos mistérios do sangue primordial.',
    stage: 'Estudos Conceituais & Arcos Narrativos',
    accentColor: 'from-red-950/40 to-slate-900',
  },
  {
    id: 'ultima-lamina-t3',
    title: 'A Última Lâmina — Temporada 3: O Crepúsculo dos Titãs',
    japaneseTitle: '最後の刃 — シーズン3: 巨人の黄昏',
    category: 'Temporada 3 · Planejamento Futuro',
    description:
      'O ápice definitivo da trilogia de A Última Lâmina. A batalha final contra a entidade primordial que deu origem à Dark Sword, decidindo o destino de toda a linhagem e o futuro do continente.',
    stage: 'Estruturação do Clímax da Trilogia',
    accentColor: 'from-purple-950/40 to-slate-900',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-capa-oficial',
    title: 'Capa Oficial — A Última Lâmina: Sombras do Sangue',
    category: 'Capas de mangás',
    imageUrl: '/assets/manga/page_01.webp',
    aspectRatio: 'vertical',
    description: 'Capa da edição oficial da Tomoshi Works apresentando os protagonistas Yutto, Stella, o Cavaleiro das Sombras e o criador Tomoshi.',
    tags: ['Capa Oficial', 'Tomoshi Works', 'Lançamento', 'Volume 1'],
  },
  {
    id: 'gal-abertura-arte',
    title: 'Arte Panorâmica — As Sombras do Sangue',
    category: 'Capas de mangás',
    imageUrl: '/assets/manga/page_09.webp',
    aspectRatio: 'vertical',
    description: 'Ilustração colorida de abertura mostrando o confronto iminente sob o céu tempestuoso.',
    tags: ['Key Visual', 'Abertura', 'Capa', 'Dark Fantasy'],
  },
  {
    id: 'gal-dragao-guerra',
    title: 'Prólogo — A Guerra do Dragão Primordial',
    category: 'Ilustrações',
    imageUrl: '/assets/manga/page_10.webp',
    aspectRatio: 'vertical',
    description: 'Ilustração dramática da guerra milenar contra a criatura primordial sobre as terras devastadas.',
    tags: ['Ilustração', 'Prólogo', 'Dragão Primordial', 'Lore'],
  },
  {
    id: 'gal-forja-darksword',
    title: 'A Forja da Dark Sword nas Chamas Azuis',
    category: 'Artes conceituais',
    imageUrl: '/assets/manga/page_11.webp',
    aspectRatio: 'vertical',
    description: 'Estudo conceitual da forja da lâmina mágica a partir das cinzas do monstro primordial.',
    tags: ['Concept Art', 'Dark Sword', 'Forja Ancestral'],
  },
  {
    id: 'gal-maldicao-runas',
    title: 'A Maldição Ancestral do Portador',
    category: 'Artes conceituais',
    imageUrl: '/assets/manga/page_12.webp',
    aspectRatio: 'vertical',
    description: 'O ancião encapuzado despertando as runas na lâmina: "Que ele consuma o portador até o fim".',
    tags: ['Concept Art', 'Runas', 'Maldição', 'Dark Fantasy'],
  },
  {
    id: 'gal-cavaleiro-sombras',
    title: 'O Cavaleiro das Sombras Reclama o Sangue',
    category: 'Personagens originais',
    imageUrl: '/assets/manga/page_14.webp',
    aspectRatio: 'vertical',
    description: 'Ficha de impacto do colossal Cavaleiro das Sombras de chifres pontiagudos e armadura espinhosa.',
    tags: ['Personagens', 'Antagonista', 'Cavaleiro das Sombras'],
  },
  {
    id: 'gal-juramento-infancia',
    title: 'O Voto de Infância: "Vamos Ficar Sozinhos Juntos"',
    category: 'Páginas de HQ',
    imageUrl: '/assets/manga/page_16.webp',
    aspectRatio: 'vertical',
    description: 'Página da HQ retratando o momento em que Yutto estende a mão para acolher Stella em meio às cinzas.',
    tags: ['Páginas de HQ', 'Drama', 'Yutto & Stella', 'Laço de Infância'],
  },
  {
    id: 'gal-confissao-stella',
    title: 'A Confissão de Amor de Stella',
    category: 'Personagens originais',
    imageUrl: '/assets/manga/page_18.webp',
    aspectRatio: 'vertical',
    description: 'Expressão de Stella sob a luz das lamparinas: "Eu sempre te amei, desde quando éramos crianças".',
    tags: ['Personagens', 'Stella', 'Emoção', 'Romance'],
  },
  {
    id: 'gal-noivado-promessa',
    title: 'O Noivado e a Promessa de Batalha',
    category: 'Páginas de HQ',
    imageUrl: '/assets/manga/page_19.webp',
    aspectRatio: 'vertical',
    description: 'Yutto e Stella selando o compromisso de caminharem e lutarem juntos contra qualquer perigo.',
    tags: ['Páginas de HQ', 'Noivado', 'Yutto & Stella', 'Compromisso'],
  },
  {
    id: 'gal-lenda-luar',
    title: 'A Lâmina Sob o Luar — Símbolo do Nosso Amor',
    category: 'Ilustrações',
    imageUrl: '/assets/manga/page_21.webp',
    aspectRatio: 'vertical',
    description: 'Composição sob a lua cheia onde os noivos contemplam a lenda da lendária espada.',
    tags: ['Ilustração', 'Luar', 'Noivos', 'Key Scene'],
  },
  {
    id: 'gal-partida-jornada',
    title: 'A Partida dos Heróis Rumo à Jornada',
    category: 'Páginas de HQ',
    imageUrl: '/assets/manga/page_23.webp',
    aspectRatio: 'vertical',
    description: 'Página final do capítulo inicial: Yutto e Stella partem de mãos dadas para a grande jornada.',
    tags: ['Páginas de HQ', 'Jornada', 'Aventura', 'Desfecho'],
  },
  {
    id: 'gal-projeto-futuro-amor',
    title: 'Projeto Futuro: A Última Lâmina do Amor',
    category: 'Projetos em desenvolvimento',
    imageUrl: '/assets/manga/page_21.webp',
    aspectRatio: 'vertical',
    description: 'Arte conceitual do projeto futuro e spin-off romântico centrado na busca de Yutto e Stella.',
    tags: ['Projetos em desenvolvimento', 'Sequência', 'Spin-off', 'Amor'],
  },
];

export const CREATIVE_STEPS: CreativeStep[] = [
  {
    id: 'step-1',
    number: '01',
    title: 'Criação de personagens',
    subtitle: 'Design visual e psicologia dos protagonistas',
    description:
      'Cada personagem nasce da fusão entre conflitos internos profundos e uma silhueta visual marcante — como Yutto em sua armadura prateada com o brasão vermelho e Stella com seus cabelos ruivos em rabo de cavalo. O design é refinado através de estudos de silhueta, testes de expressividade e coerência visual em cada prancha.',
    details: [
      'Silhueta reconhecível e trajes com influências medievais e elementos sombrios',
      'Testes de fidelidade estética e consistência de trajes em múltiplos ângulos de câmera',
      'Definição de motivações profundas, laços de infância e o voto de noivado e lealdade',
    ],
    iconName: 'UserCheck',
  },
  {
    id: 'step-2',
    number: '02',
    title: 'Desenvolvimento de roteiros',
    subtitle: 'Arcos dramáticos e narrativa quadro a quadro',
    description:
      'Construção de roteiros com ritmo deliberado e intensidade narrativa, estruturando atos dramáticos, tensão emocional, conflitos de honra e sequenciamento de páginas com forte impacto expressivo desde a guerra do dragão até a busca pela lâmina.',
    details: [
      'Estruturação de atos narrativos e ganchos de transição entre capítulos e temporadas',
      'Roteirização com especificações de enquadramentos e ângulos de câmera cinematográficos',
      'Elaboração de diálogos concisos que reforçam a tensão romântica e o mistério da maldição',
    ],
    iconName: 'BookOpen',
  },
  {
    id: 'step-3',
    number: '03',
    title: 'Construção de universos',
    subtitle: 'Mitologia, regras místicas e cenários sombrios',
    description:
      'A Dark Sword nasceu há milênios das cinzas de um Dragão Primordial, moldada em fogo azul com a advertência: "Se ninguém possuir este poder... que ele consuma o portador até o fim."',
    details: [
      'Sistemas de energia espiritual e o preço vital exigido pela Dark Sword',
      'Cenários atmosféricos: vilarejos em chamas, montanhas calcinadas e santuários sob o luar',
      'Linhagens ancestrais, legados familiares e perseguição pelo sangue místico',
    ],
    iconName: 'Compass',
  },
  {
    id: 'step-4',
    number: '04',
    title: 'Produção de páginas de mangá',
    subtitle: 'Do storyboard e rascunhos à arte final e diagramação',
    description:
      'Elaboração cuidadosa de cada uma das 23 páginas a partir de storyboards conceituais, refinamento anatômico, aplicação de iluminação dramática e diagramação de balões para guiar o fluxo de leitura dinâmico.',
    details: [
      'Diagramação de painéis para guiar o fluxo visual intuitivo do leitor',
      'Paleta de cores atmosférica com iluminação dramática de tochas e luar',
      'Composição balanceada entre planos de ação aberta e closes dramáticos de emoção',
    ],
    iconName: 'PenTool',
  },
  {
    id: 'step-5',
    number: '05',
    title: 'Desenvolvimento de novas histórias e mangás',
    subtitle: 'Construção contínua da narrativa e temporadas',
    description:
      'Com o lançamento oficial de A Última Lâmina — Sombras do Sangue, a Tomoshi Works já estrutura os próximos passos do universo: A Última Lâmina do Amor, Temporada 2 (O Despertar da Maldição) e Temporada 3 (O Crepúsculo dos Titãs).',
    details: [
      'Planejamento cronológico do universo e expansão dos arcos narrativos',
      'Cadernos conceituais de novos vilões, monstros e artefatos lendários',
      'Desenvolvimento de edições em quadrinhos e conteúdos dedicados para os fãs',
    ],
    iconName: 'Sparkles',
  },
];

export const INSTAGRAM_LINKS = {
  professional: {
    name: 'Tomoshi Works (Perfil Profissional)',
    handle: '@tomoshi_works',
    url: 'https://www.instagram.com/tomoshi_works/',
    label: 'Perfil Profissional',
    description: 'Portfólio de ilustrações, atualizações de projetos e contato profissional do criador.',
  },
  channel: {
    name: 'Tomoshi Animes 76 (Instagram do Canal)',
    handle: '@tomoshi_amimes76',
    url: 'https://www.instagram.com/tomoshi_amimes76/',
    label: 'Instagram do Canal',
    description: 'Conteúdos sobre animes, novidades da HQ, bastidores e interação com a comunidade.',
  },
  atlasSonata: {
    name: 'Atlas Dell’Arte (Atlas Sonata)',
    handle: '@atlas_sonata',
    url: 'https://www.instagram.com/atlas_sonata/',
    label: 'Design Gráfico & Editorial',
    description: 'Instagram oficial do responsável pelo Design Gráfico e editorial da HQ A Última Lâmina.',
  },
};

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    name: 'Tomoshi Animes 76',
    platform: 'YouTube',
    url: 'https://www.youtube.com/@TomoshiAnimes76',
    handle: '@TomoshiAnimes76',
    description: 'Acompanhe os vídeos, conteúdos de anime e novidades da Tomoshi Works.',
    isPrimary: true,
    ctaText: 'Inscreva-se no canal',
  },
  {
    name: 'Tomoshi Works (Perfil Profissional)',
    platform: 'Instagram',
    url: 'https://www.instagram.com/tomoshi_works/',
    handle: '@tomoshi_works',
    description: 'Perfil profissional oficial da Tomoshi Works no Instagram.',
    isPrimary: false,
    ctaText: 'Acessar Perfil Profissional',
  },
  {
    name: 'Tomoshi Animes 76 (Instagram do Canal)',
    platform: 'Instagram',
    url: 'https://www.instagram.com/tomoshi_amimes76/',
    handle: '@tomoshi_amimes76',
    description: 'Instagram oficial do canal @Tomoshi Animes76 com novidades e bastidores.',
    isPrimary: false,
    ctaText: 'Seguir Canal no Instagram',
  },
  {
    name: 'Atlas Dell’Arte (Atlas Sonata)',
    platform: 'Instagram',
    url: 'https://www.instagram.com/atlas_sonata/',
    handle: '@atlas_sonata',
    description: 'Perfil oficial no Instagram do Design Gráfico e editorial da HQ.',
    isPrimary: false,
    ctaText: 'Acessar @atlas_sonata',
  },
  {
    name: 'TikTok',
    platform: 'TikTok',
    url: 'https://www.tiktok.com/@tomoshianimes76',
    handle: '@tomoshianimes76',
    description: 'Conteúdos rápidos, animes e novidades.',
    isPrimary: false,
    ctaText: 'Seguir no TikTok',
  },
  {
    name: 'Kwai',
    platform: 'Kwai',
    url: 'https://www.kwai.com/@TomoshiAnimes1000000',
    handle: '@TomoshiAnimes1000000',
    description: 'Acompanhe também os conteúdos publicados no Kwai.',
    isPrimary: false,
    ctaText: 'Seguir no Kwai',
  },
];

export const HQ_TEAM: TeamMember[] = [
  {
    id: 'author-creator',
    name: 'Tomoshi Works',
    role: 'Autor e Diretor',
    badge: 'Tomoshi Works | Autor e Diretor',
    imageUrl: '/assets/aistudio/foto_de_perfil_7a626215.jpeg',
    description:
      'Autor e Diretor de todo o universo da saga, criador dos personagens Yuuto, Stella e o Cavaleiro das Sombras. Responsável pela concepção dos arcos dramáticos, mitologia da Dark Sword e direção geral da obra.',
    contributions: [
      'Autoria e direção geral da HQ',
      'Criação do universo e mitologia da Dark Sword',
      'Roteirização completa dos diálogos e cenas',
      'Formado pela FATEC Jaú',
    ],
    iconName: 'Feather',
  },
  {
    id: 'assistant-director',
    name: 'BigBossSnakeMg',
    role: 'Diretor assistente',
    badge: 'Diretor assistente BigBossSnakeMg',
    description:
      'Diretor assistente de produção da HQ "A Última Lâmina: Sombras do Sangue", atuando no apoio à direção criativa, acompanhamento de cenas, continuidade narrativa e organização das entregas do projeto.',
    contributions: [
      'Direção assistente da obra',
      'Apoio à direção criativa e narrativa',
      'Revisão de ritmo e continuidade das cenas',
      'Coordenação junto à equipe de desenvolvimento',
    ],
    iconName: 'Compass',
  },
  {
    id: 'design-editorial',
    name: 'Atlas Dell’Arte',
    role: 'Design Gráfico e editorial',
    badge: 'Atlas Dell’Arte | Design Gráfico e editorial',
    description:
      'Responsável pelo Design Gráfico e editorial da obra, atuando desde a diagramação até o design — edição visual, ilustração, composição gráfica, letreiramento e masterização das páginas para web e PDF.',
    contributions: [
      'Design Gráfico e editorial completo da HQ',
      'Diagramação, composição e letreiramento',
      'Edição visual e acabamento em fantasia sombria',
      'Masterização para leitor interativo web e PDF',
    ],
    iconName: 'Layers',
  },
  {
    id: 'soundtrack-ost',
    name: 'Trilha Sonora & Audiovisual',
    role: 'Composição Musical & Produção da Abertura',
    badge: 'Música & Vídeo Oficial',
    description:
      'Produção e mixagem da música tema oficial de abertura de "A Última Lâmina: Sombras do Sangue", unindo symphonic metal com elementos orquestrais épicos.',
    contributions: [
      'Música de abertura original "Sombras do Sangue"',
      'Letra temática oficial da trilha sonora',
      'Edição do vídeo de lançamento oficial',
      'Integração multimídia na experiência do leitor',
    ],
    iconName: 'Music',
  },
];

