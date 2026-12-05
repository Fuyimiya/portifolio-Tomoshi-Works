import { FatecProject, FatecSubject } from '../types';

export interface FatecSubjectMeta {
  id: FatecSubject | 'Todos';
  name: string;
  description: string;
  icon: string;
}

export const FATEC_STUDENT_INFO = {
  institution: 'Faculdade de Tecnologia de Jahu (Fatec Jahu)',
  course: 'Tecnologia em Sistemas para Internet',
  author: 'Josué Rodrigues dos Santos',
  githubProfile: 'https://github.com/Fuyimiya/Fujimiya',
  tagline: 'Portfólio de Projetos Acadêmicos, Engenharia de Software, IA Visual e Banco de Dados',
  description:
    'Acervo completo de trabalhos desenvolvidos no curso superior de Tecnologia em Sistemas para Internet na Fatec Jahu, organizados e separados por matéria: Bancos de Dados & SQL, Engenharia de Software, Design Digital & Front-End, Programação Web (PHP), Inteligência Artificial & Computação Visual, Cibersegurança (Fortinet), Encontrabilidade e Lógica de Programação.',
};

export const FATEC_SUBJECTS: FatecSubjectMeta[] = [
  {
    id: 'Todos',
    name: 'Todas as Matérias',
    description: 'Visualização completa com todas as disciplinas separadas por seção.',
    icon: 'GraduationCap',
  },
  {
    id: 'Bancos de Dados & SQL',
    name: 'Bancos de Dados & SQL',
    description: 'Modelagem conceitual (Draw.io), normalização 3FN, scripts DDL/DML e carga relacional em MySQL.',
    icon: 'Database',
  },
  {
    id: 'Engenharia de Software & Modelagem',
    name: 'Engenharia de Software & Modelagem',
    description: 'Engenharia de requisitos, fluxos comportamentais e diagramas de Casos de Uso UML.',
    icon: 'Layers',
  },
  {
    id: 'Design Digital & Front-End',
    name: 'Design Digital & Front-End',
    description: 'UI/UX Design no Figma/Canva, prototipação web e mobile, HTML5 semântico e CSS3 (Box Model).',
    icon: 'Palette',
  },
  {
    id: 'Programação Web & Back-End',
    name: 'Programação Web & Back-End (PHP)',
    description: 'Desenvolvimento server-side com PHP, controle de sessões, autenticação e operações CRUD em MySQL.',
    icon: 'Server',
  },
  {
    id: 'Inteligência Artificial & Computação Visual',
    name: 'Inteligência Artificial & Computação Visual',
    description:
      'Engenharia de prompts, geração de arte sequencial, prototipagem de personagens e cenários em Lucid Origin & Leonardo Lightning XL.',
    icon: 'Sparkles',
  },
  {
    id: 'Segurança da Informação & Redes',
    name: 'Segurança da Informação & Redes',
    description: 'Capacitação técnica Fortinet Cybersecurity, NGFW, Zero Trust (ZTNA), SASE e proteção OWASP.',
    icon: 'Shield',
  },
  {
    id: 'Encontrabilidade & Arquitetura da Informação',
    name: 'Encontrabilidade & Arquitetura da Informação',
    description: 'Pesquisa científica sobre indexação, motores de busca internos, UX e conversão em sistemas web.',
    icon: 'BookOpen',
  },
  {
    id: 'Lógica de Programação & Algoritmos',
    name: 'Lógica de Programação & Algoritmos',
    description: 'Dedução lógica, matrizes de restrições, recursividade e resolução de problemas clássicos.',
    icon: 'Binary',
  },
];

export const FATEC_PROJECTS: FatecProject[] = [
  // ============================================================================
  // 1. BANCOS DE DADOS & SQL
  // ============================================================================
  {
    id: 'streamall-database',
    title: 'StreamAll — Arquitetura de Banco de Dados Relacional',
    subtitle: 'Modelagem completa de sistema de streaming de filmes, séries e músicas',
    category: 'Bancos de Dados & SQL',
    subject: 'Banco de Dados Relacional',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Modelagem relacional de alta complexidade contendo 14 entidades interligadas para suportar uma plataforma completa de streaming de mídia. Desenvolvido com diagrama entidade-relacionamento conceitual no Draw.io e implementação física em MySQL com normalização 3FN.',
    highlights: [
      '14 tabelas relacionais com especialização de conteúdo (Músicas, Filmes e Séries)',
      'Diagrama Entidade-Relacionamento detalhado elaborado no Draw.io',
      'Integridade referencial estrita com chaves primárias e estrangeiras compostas',
      'Controle temporal de assinaturas, planos e múltiplos perfis de usuários',
      'Gestão de playlists personalizadas com ordenação de itens e visibilidade',
    ],
    technologies: ['SQL ANSI', 'MySQL', 'Draw.io', 'Modelagem Relacional', 'Normalização 3FN'],
    diagramImage: '/assets/aistudio/streamall_drawio_4568906f.webp',
    codeLanguage: 'sql',
    codeSnippet: `-- Nome Completo: Josué Rodrigues dos Santos
-- Trabalho Sistema StreamAll - Banco de Dados

DROP DATABASE IF EXISTS streamall;
CREATE DATABASE streamall;
USE streamall;

CREATE TABLE usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    data_nascimento DATE NOT NULL,
    nome_exibicao VARCHAR(100) NOT NULL
);

CREATE TABLE plano (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco_mensal DECIMAL(10,2) NOT NULL,
    max_qualidade_audio VARCHAR(50) NOT NULL,
    max_qualidade_video VARCHAR(50) NOT NULL,
    max_telas_simultaneas INT NOT NULL
);

CREATE TABLE assinatura (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    plano_id INT NOT NULL,
    data_inicio DATE NOT NULL,
    data_fim DATE,
    status VARCHAR(20) NOT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
    FOREIGN KEY (plano_id) REFERENCES plano(id) ON DELETE RESTRICT
);

CREATE TABLE conteudo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    duracao_segundos INT NOT NULL,
    data_launch DATE NOT NULL,
    tipo_conteudo ENUM('musica', 'filme', 'episodio') NOT NULL
);`,
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },

  {
    id: 'ordem-servico-database',
    title: 'Sistema de Ordem de Serviço & Assistência Técnica',
    subtitle: 'Modelagem DDL para gerenciamento de clientes, equipamentos e técnicos',
    category: 'Bancos de Dados & SQL',
    subject: 'Banco de Dados & Modelagem Física',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Projeto de banco de dados relacional voltado ao controle de ordens de serviço (OS) em assistência técnica. Estrutura entidades associativas OS_Item e OS_Servico para ligar ordens de serviço a múltiplos serviços e peças aplicadas, garantindo rastreabilidade do técnico responsável e histórico de manutenções.',
    highlights: [
      'Relacionamento N:M resolvido por tabelas associativas OS_Item e OS_Servico',
      'Controle detalhado de horas de aplicação de técnicos e custos unitários',
      'Cadastro completo de equipamentos com ano de fabricação e especificações',
      'Auditoria de datas de abertura e fechamento das ordens de serviço',
    ],
    technologies: ['SQL DDL', 'Modelagem Relacional', 'Chaves Estrangeiras', 'MySQL'],
    codeLanguage: 'sql',
    codeSnippet: `CREATE TABLE Cliente (
    id_cliente INTEGER NOT NULL,
    nome VARCHAR(100),
    logradouro VARCHAR(100),
    numero VARCHAR(10),
    bairro VARCHAR(50),
    cep VARCHAR(10),
    cidade VARCHAR(50),
    estado VARCHAR(2),
    telefone VARCHAR(20),
    email VARCHAR(100),
    PRIMARY KEY (id_cliente)
);

CREATE TABLE Equipamento (
    id_equipamento INTEGER NOT NULL,
    id_cliente INTEGER NOT NULL,
    descricao VARCHAR(100),
    marca VARCHAR(50),
    ano_fabricacao INTEGER,
    detalhes_config TEXT,
    observacoes TEXT,
    PRIMARY KEY (id_equipamento),
    FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente)
);

CREATE TABLE Ordem_Servico (
    id_os INTEGER NOT NULL,
    id_cliente INTEGER NOT NULL,
    id_equipamento INTEGER NOT NULL,
    id_tecnico INTEGER,
    data_abertura DATE,
    data_fechamento DATE,
    PRIMARY KEY (id_os),
    FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),
    FOREIGN KEY (id_equipamento) REFERENCES Equipamento(id_equipamento),
    FOREIGN KEY (id_tecnico) REFERENCES Tecnico(id_tecnico)
);`,
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },

  {
    id: 'scripts-dml-ddl-fatec',
    title: 'Scripts DDL/DML & Carga Massiva (Aulas 10, 11 e 13)',
    subtitle: 'Práticas de consultas, normalização, constraints e inserções em lote',
    category: 'Bancos de Dados & SQL',
    subject: 'Linguagem de Manipulação de Dados (SQL)',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Caderno prático com os scripts completos das Aulas 10, 11 e 13 da Fatec Jahu. Aborda instruções DDL (CREATE DATABASE, DROP, USE, DESCRIBE, SHOW TABLES) e comandos DML de carga massiva: inserção de clientes, categorias, pedidos, produtos e tabelas associativas produto_pedido com ordenação ASC/DESC.',
    highlights: [
      'Carga massiva relacional com 8 scripts SQL organizados por aula (10, 11 e 13)',
      'Exercícios de ordenação com ORDER BY em chaves alfanuméricas e numéricas',
      'Tratamento de auto incremento e constraints de unicidade (UNIQUE)',
      'Documentação de comandos DDL para criação, inspeção e manutenção de tabelas',
    ],
    technologies: ['MySQL', 'SQL DML', 'SQL DDL', 'Carga de Dados', 'Database Administration'],
    codeLanguage: 'sql',
    codeSnippet: `/* ATUALIZADO EM: 05/05/2025 - Aulas 10, 11 e 13 Fatec Jahu */
SELECT VERSION();
SHOW DATABASES;
CREATE DATABASE BANCO;
USE BANCO;

CREATE TABLE categoria(
    prod_catcodigo INT PRIMARY KEY AUTO_INCREMENT,
    prod_catnome VARCHAR(255) NOT NULL UNIQUE
);

INSERT INTO categoria (prod_catnome) VALUES 
('Camisetas'), ('Calças'), ('Vestidos'), ('Saias'), 
('Jaquetas'), ('Blusas'), ('Shorts'), ('Macacões');

INSERT INTO cliente (cli_cpf, cli_nome, cli_rua, cli_numero, cli_bairro, cli_telefone) VALUES
('12345678901', 'Ana Paula Ferreira', 'Rua das Flores', 123, 'Centro', '11987654321'),
('23456789012', 'Bruno Henrique Souza', 'Avenida Brasil', 456, 'Jardim América', '11976543210');

-- Consulta ordenada
SELECT cli_cpf, cli_nome FROM cliente ORDER BY cli_nome ASC;`,
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: 'Maio de 2025',
  },

  // ============================================================================
  // 2. ENGENHARIA DE SOFTWARE & MODELAGEM
  // ============================================================================
  {
    id: 'casos-de-uso-petshop',
    title: 'Modelagem de Casos de Uso & Fluxo de Processos Pet Shop',
    subtitle: 'Engenharia de requisitos e diagrama comportamental de e-commerce e serviços',
    category: 'Engenharia de Software & Modelagem',
    subject: 'Engenharia de Software',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Diagrama abrangente de casos de uso e fluxo de navegação para um sistema integrado de Pet Shop. Mapeia a jornada completa do usuário desde login, criação de conta, análise de dados cadastrais, confirmação por e-mail e leitura de termos de uso até a bifurcação entre e-commerce de produtos e agendamento de banho e tosa.',
    highlights: [
      'Mapeamento completo da jornada do cliente em 34 etapas encadeadas',
      'Separação clara entre serviços de banho & tosa e catálogo de compras',
      'Especificações de subetapas: lavagem simples, corte de unhas e tosa por raça',
      'Requisitos funcionais de validação de CPF, data de nascimento e senhas',
    ],
    technologies: ['UML', 'Casos de Uso', 'Engenharia de Requisitos', 'Mapeamento de Processos'],
    diagramImage: '/assets/aistudio/Imagem_Casos_de_uso_909d6b51.jpg',
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },

  // ============================================================================
  // 3. DESIGN DIGITAL & FRONT-END
  // ============================================================================
  {
    id: 'ticket-trade-projeto',
    title: 'Ticket Trade — Plataforma Web & Mobile de Compra Segura',
    subtitle: 'Projeto de aplicativo e portal para negociação de ingressos contra fraudes',
    category: 'Design Digital & Front-End',
    subject: 'Design de Interfaces & Experiência do Usuário (UI/UX)',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos & Equipe Ticket Trade',
    description:
      'Projeto interdisciplinar da Fatec Jahu com apresentação oficial em sala de aula (registrada em foto da equipe). Desenvolve a identidade visual, protótipos de alta fidelidade para web, mobile e versão v2 no Canva/Figma, focando em autenticação de ingressos, prevenção contra phishing e suporte ao consumidor.',
    highlights: [
      'Apresentação presencial da equipe na Fatec Jahu registrada em foto oficial',
      'Prototipação completa em 3 entregas: Portal Web, Versão Mobile e Versão 2',
      'Fluxo de autenticação de bilhetes e proteção contra ingressos falsos',
      'Central de ajuda estruturada com FAQ abrangente e canal Procon/Devolução',
    ],
    technologies: ['Figma', 'Canva', 'UI/UX Design', 'Design Responsivo', 'Prototipagem Mobile'],
    diagramImage: '/assets/aistudio/IMG-20250518-WA0016_66b98e7d.jpg',
    galleryImages: ['/assets/aistudio/IMG-20250518-WA0016_66b98e7d.jpg'],
    pdfPath: '/assets/aistudio/Empresa_fe7e712d.pdf',
    extraPdfs: [
      { label: 'Protótipo Mobile (empresa_mobile.pdf)', path: '/assets/aistudio/empresa_mobile_b7a4565a.pdf' },
      { label: 'Documento Versão 2 (Versão_2.pdf)', path: '/assets/aistudio/Vers_o_2_10cdc733.pdf' },
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: 'Maio de 2025',
  },

  {
    id: 'studiomusic-interface',
    title: 'StudioMusic — Interface Web para Estúdio Musical',
    subtitle: 'Plataforma para criadores de trilhas sonoras e curadoria de música de anime',
    category: 'Design Digital & Front-End',
    subject: 'Design Digital & Prototipação Web',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Projeto de interface web voltado para comunidade musical de animes e estúdio de produção sonora. Contém layout de perfil artístico, feed de postagens, galeria de fotos de shows e lançamentos, sistema de conexões entre curadores e guia de estilo.',
    highlights: [
      'Design temático com identidade visual em anime e cultura pop japonesa',
      'Estrutura modular de feed com sistema de curtidas e comentários',
      'Galeria fotográfica de lançamentos em grid responsivo',
      'Documento de especificação visual em PDF integrado para download',
    ],
    technologies: ['UI/UX Design', 'Web Design', 'Design Gráfico', 'Prototipação'],
    pdfPath: '/assets/aistudio/App_de_anime_222dfade.pdf',
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },

  {
    id: 'akari-pizzaria-css',
    title: 'Akari Pizzaria — Projeto Web Front-End & Box Model',
    subtitle: 'Exercício prático de estilização CSS posicional e layout em caixas',
    category: 'Design Digital & Front-End',
    subject: 'Desenvolvimento Web Front-End (HTML & CSS)',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Trabalho de desenvolvimento web aplicando conceitos de Box Model, posicionamento absoluto e relativo, float, clear e menus multinível. O projeto é contextualizado com ilustrações exclusivas da personagem Akari como garçonete de pizzaria.',
    highlights: [
      'Ilustrações originais da Akari Pizzaria integradas ao projeto',
      'Exercício prático de Box Model (#box-container, float, clear, position)',
      'Menu de navegação com subníveis e suporte a multimídia',
      'Código CSS completo disponível para leitura e cópia',
    ],
    technologies: ['HTML5', 'CSS3', 'Box Model', 'CSS Positioning', 'Design Gráfico'],
    diagramImage: '/assets/aistudio/Capa_Akari_Pizzaria_d9b12302.webp',
    galleryImages: [
      '/assets/aistudio/Capa_Akari_Pizzaria_d9b12302.webp',
      '/assets/aistudio/Capa_Akari_240x240_d13d9a2e.webp',
    ],
    codeLanguage: 'css',
    codeSnippet: `/* boxmodel.css - Exercício Prático Fatec Jahu */
#box-container {
    margin: 40px 20px;
    height: 450px;
    width: 400px; 
    border: 5px solid rgb(150, 54, 80); 
}

#box1 {  
    height: 50px;
    width: 60px;
    border: 5px solid #0ff;
    position: absolute;
    top: 10px;
    left: 10px;
}

#box2 {
    height: 50px;
    width: 60px;
    border: 5px solid #00f;
    float: left;
}

#clear {
    clear: left;
}

#box3 {
    height: 50px;
    width: 60px;
    border: 5px solid #f00;
}`,
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },

  {
    id: 'portal-fatec-html-multimidia',
    title: 'Portal Acadêmico Fatec — HTML5 & Multimídia',
    subtitle: 'Página pessoal com menu multinível, depoimento acadêmico, vídeo e áudio nativos',
    category: 'Design Digital & Front-End',
    subject: 'Padrões Web & Marcação HTML',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Projeto introdutório de Desenvolvimento Web desenvolvido na Fatec Jahu (arquivo site_jose.html). Estrutura uma barra de navegação dropdown com rotas acadêmicas (Fatec, Lançamentos, Mapa do Site, Projetos, Curriculum, Hobbies e Links), além de incorporar tags nativas <video> e <audio> com controles personalizados e retrato do autor.',
    highlights: [
      'Menu hierárquico em listas aninhadas (<ul> / <li>) para navegação temática',
      'Incorporação de elementos multimídia nativos (<video> e <audio>)',
      'Integração com folha de estilos externa (estilo.css) e seções de depoimento',
      'Registro fotográfico oficial do estudante integrado ao portfólio',
    ],
    technologies: ['HTML5', 'CSS3', 'Multimídia Web', 'Navegação Hierárquica'],
    diagramImage: '/assets/aistudio/foto_josu__cb486258.jpeg',
    codeLanguage: 'html',
    codeSnippet: `<!-- site_jose.html - Projeto Fatec Jahu -->
<div class="menu">
  <ul>
    <li>
      <a>Fatec</a>
      <ul>
        <li><a href="fatec.html">fatec</a></li>
        <li><a href="">Lançamentos</a></li>
        <li><a href="">Mapa do Site</a></li>
      </ul>
    </li>
    <li><a href="">Projetos</a></li>
    <li><a href="">Curriculum</a></li>
    <li><a href="">Hobbies</a></li>
    <li><a href="links.html">Links</a></li>
  </ul>
</div>

<div class="fatec">
  <img src="fateclogo.png">
  <h2 class="h2">Depoimento sobre ter escolhido a Fatec:</h2>
</div>

<video class="video" width="400" height="300" controls>
  <source src="motivofatec.mp4" type="video/mp4">
</video>
<audio class="audio" controls>
  <source src="audiomotivo.mp3" type="audio/mp3">
</audio>`,
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024',
  },

  // ============================================================================
  // 4. PROGRAMAÇÃO WEB & BACK-END (PHP)
  // ============================================================================
  {
    id: 'mangateca-php-mysql',
    title: 'Mangateca (MangaLicious) — Sistema Web PHP / MySQL',
    subtitle: 'Arquitetura MVC com controle de sessão, CRUD de mangás e painel administrativo',
    category: 'Programação Web & Back-End',
    subject: 'Programação Web Orientada a Servidor (PHP)',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Sistema completo desenvolvido em PHP puro integrado ao banco de dados MySQL para gerenciamento de acervo de mangás. Inclui controle de autenticação de usuários e administradores com sessões seguras, operações completas de CRUD para obras, gêneros e mangakás, sistema de favoritos e avaliações de leitores.',
    highlights: [
      '25 scripts PHP estruturados em módulos de autenticação, catálogo e administração',
      'Controle de sessões com login.php, iniciar_session.php, verificar.php e logout.php',
      'Painéis dedicados: header público e header_administrador.html para gestão',
      'Módulos completos: form_manga, edit_manga, deletar_manga, favoritos e avaliacao',
    ],
    technologies: ['PHP 8', 'MySQL', 'Sessões Web', 'CRUD', 'Segurança Web', 'HTML5'],
    codeLanguage: 'php',
    codeSnippet: `<?php
// iniciar_session.php - Controle de Autenticação Fatec Jahu
session_start();

if (!isset($_SESSION['usuario_logado'])) {
    header("Location: login.php?erro=autenticacao");
    exit();
}

require_once 'conexao.php';

// Verificação de permissões de administrador
$usuario_id = $_SESSION['usuario_id'];
$query = "SELECT nivel_acesso FROM usuarios WHERE id = :id";
$stmt = $pdo->prepare($query);
$stmt->bindParam(':id', $usuario_id);
$stmt->execute();
$usuario = $stmt->fetch(PDO::FETCH_ASSOC);

if ($usuario['nivel_acesso'] !== 'admin') {
    header("Location: home.php");
    exit();
}
?>`,
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },

  // ============================================================================
  // 5. INTELIGÊNCIA ARTIFICIAL & COMPUTAÇÃO VISUAL (64 ILUSTRAÇÕES ÚNICAS)
  // ============================================================================
  {
    id: 'ia-capas-templo-lamina',
    title: 'Prototipagem de Capas & Templo da Lâmina Sagrada',
    subtitle: 'Série de 8 conceitos visuais gerados com Lucid Origin para identidade da HQ',
    category: 'Inteligência Artificial & Computação Visual',
    subject: 'IA Generativa & Direção de Arte Visual',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Estudo prático de engenharia de prompts visuais no modelo Lucid Origin para definir a identidade estética da HQ "A Última Lâmina do Amor". Explora 4 propostas de capa editorial com composição dramática e 4 variações arquitetônicas do templo antigo em ruínas abrigando a espada sagrada sob feixes de luz.',
    highlights: [
      '4 conceitos de capa editorial explorando contraste quente/frio e luz dramática',
      '4 interpretações de cenário: templo ancestral em ruínas e altar da lâmina',
      'Controle de iluminação volumétrica, ruínas em pedra e atmosfera dark fantasy',
      'Seleção iterativa de referências visuais para o capítulo piloto da HQ',
    ],
    technologies: ['Lucid Origin', 'Engenharia de Prompts', 'Direção de Arte', 'Concept Art'],
    diagramImage: '/assets/aistudio/Lucid_Origin_Crie_uma_capa_para_a_HQ_A_ltima_lmina_do_amor_Per_0_913c6228.jpg',
    galleryImages: [
      '/assets/aistudio/Lucid_Origin_Crie_uma_capa_para_a_HQ_A_ltima_lmina_do_amor_Per_0_913c6228.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_capa_para_a_HQ_A_ltima_lmina_do_amor_Per_1_a8834484.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_capa_para_a_HQ_A_ltima_lmina_do_amor_Per_2_59b2de93.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_capa_para_a_HQ_A_ltima_lmina_do_amor_Per_3_181897df.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_Descrio_Templo_antigo_em_ru_0_7e2e55f8.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_Descrio_Templo_antigo_em_ru_1_98d558c6.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_Descrio_Templo_antigo_em_ru_2_f7d6e77b.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_Descrio_Templo_antigo_em_ru_3_1d0275f6.jpg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2025',
  },

  {
    id: 'ia-personagens-duelo-zagan',
    title: 'Character Design & Confronto: Yutto, Stella e Zagan',
    subtitle: '17 estudos visuais comparando Leonardo Lightning XL e Lucid Origin',
    category: 'Inteligência Artificial & Computação Visual',
    subject: 'IA Generativa & Character Design',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Bateria comparativa de 17 gerações testando consistência de personagens entre os motores Leonardo Lightning XL e Lucid Origin. Inclui retratos de Yutto (jovem guerreiro e closeups de expressão intensa), Stella (armadura branca e cabelos ruivos) e o clímax de confronto entre Yutto e Zagan com espada em punho.',
    highlights: [
      'Comparação técnica entre Leonardo Lightning XL (5 cenas) e Lucid Origin (12 cenas)',
      'Estudos de expressão facial extrema: closeups dramáticos de Yutto em combate',
      'Consistência de figurino para Stella com armadura clara e lâmina energética',
      'Cenas dinâmicas de ação e tensão emocional entre protagonistas e antagonista',
    ],
    technologies: ['Leonardo Lightning XL', 'Lucid Origin', 'Character Sheet', 'Estilo Anime/HQ'],
    diagramImage: '/assets/aistudio/Leonardo_Lightning_XL_Quadro_1_Yutto_encara_Zagan_espada_em_pu_0__1__e19273b3.jpg',
    galleryImages: [
      '/assets/aistudio/Leonardo_Lightning_XL_Quadro_1_Yutto_encara_Zagan_espada_em_pu_0__1__e19273b3.jpg',
      '/assets/aistudio/Leonardo_Lightning_XL_Quadro_1_Yutto_encara_Zagan_espada_em_pu_0_b57f7038.jpg',
      '/assets/aistudio/Leonardo_Lightning_XL_Quadro_1_Yutto_encara_Zagan_espada_em_pu_1__1__fba23097.jpg',
      '/assets/aistudio/Leonardo_Lightning_XL_Quadro_1_Yutto_encara_Zagan_espada_em_pu_1_b1de0d42.jpg',
      '/assets/aistudio/Leonardo_Lightning_XL_Yutto_e_Stella_prestes_a_se_beijar_mas_i_3__1__290f60c2.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Yutto_jovem_guerreiro_cabelos_castanhos__0_73972eb0.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Yutto_jovem_guerreiro_cabelos_castanhos__1_b210160b.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Yutto_jovem_guerreiro_cabelos_castanhos__2_420b9a3b.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Yutto_jovem_guerreiro_cabelos_castanhos__3_8a895524.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Stella_cabelos_ruivos_longos_armadura_br_0_43c09f35.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Stella_cabelos_ruivos_longos_armadura_br_1_f5802263.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Stella_cabelos_ruivos_longos_armadura_br_2_6e4af30e.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Stella_cabelos_ruivos_longos_armadura_br_3_5cef310a.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Closeup_de_Yutto_gritando_com_uma_expres_0_a4acfb40.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Closeup_de_Yutto_gritando_com_uma_expres_1_f13d6011.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Closeup_de_Yutto_gritando_com_uma_expres_2_6de5c854.jpg',
      '/assets/aistudio/Lucid_Origin_Quadro_1_Closeup_de_Yutto_gritando_com_uma_expres_3_09973636.jpg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2025',
  },

  {
    id: 'ia-quadros-duplos-sombrio',
    title: 'Arte Sequencial em Dois Quadros: A Sombra & O Vilão Zagan',
    subtitle: '12 composições split-panel explorando simetria e contraste entre luz e trevas',
    category: 'Inteligência Artificial & Computação Visual',
    subject: 'Composição Sequencial & Storyboard com IA',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Experimento de diagrama em dois quadros simultâneos via prompt estruturado ("Quadro 1 / Quadro 2"). Reúne 12 variações visuais retratando o vilão Zagan, entidades sombrias em vermelho carmesim e contrastes conceituais que deram origem às páginas da lenda na HQ.',
    highlights: [
      'Estruturação de layout bipartido diretamente no prompt generativo',
      'Paleta dark fantasy dominada por preto, cinza metálico e carmesim',
      'Exploração visual da ascensão das sombras e nascimento da lâmina',
      'Referências diretas utilizadas na diagramação final de HQ',
    ],
    technologies: ['Lucid Origin', 'Split-Panel Layout', 'Storyboarding', 'Dark Fantasy'],
    diagramImage: '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadrosQuadro_1_Si_0_cc3909ef.jpg',
    galleryImages: [
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadrosQuadro_1_Si_0_cc3909ef.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadrosQuadro_1_Si_1_c27d7a74.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadrosQuadro_1_Si_2_0b58cdf0.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadrosQuadro_1_Si_3_3944dd12.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadros_Quadro_1_ViloZagan_cabelos_loi_0_2596d64e.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadros_Quadro_1_ViloZagan_cabelos_loi_1_ba66b5da.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadros_Quadro_1_ViloZagan_cabelos_loi_2_05af2b4d.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadros_Quadro_1_ViloZagan_cabelos_loi_3_cfb5498c.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_3_composta_por_2_quadros_distintos_cada_um_0_8c37c277.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_3_composta_por_2_quadros_distintos_cada_um_1_5873e954.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_3_composta_por_2_quadros_distintos_cada_um_2_afb09c0e.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_3_composta_por_2_quadros_distintos_cada_um_3_4c1a41a5.jpg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2025',
  },

  {
    id: 'ia-quadros-stella-yutto',
    title: 'Arte Sequencial em Dois Quadros: Pacto de Stella & Yutto',
    subtitle: '8 estudos de diálogos, juramentos e reações dramáticas em quadrinhos',
    category: 'Inteligência Artificial & Computação Visual',
    subject: 'Narrativa Visual & Prototipagem de Páginas',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Série de 8 pranchas experimentais em múltiplos quadros focadas na interação entre Stella e Yutto diante da maldição da espada. Avalia enquadramento cinematográfico, balões de fala gerados por modelo e alternância entre plano geral e close-up emocional.',
    highlights: [
      'Testes de enquadramento entre corpo inteiro e close-up dramático',
      'Exploração de balões narrativos e legendas integradas na prancha',
      'Continuidade visual do peso emocional carregado pelos protagonistas',
      'Base visual usada para definir o ritmo de leitura da HQ',
    ],
    technologies: ['Lucid Origin', 'Sequential Art', 'Framing & Pacing', 'Design de HQ'],
    diagramImage: '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadros_Quadro_1_S_0_0ddfbfd6.jpg',
    galleryImages: [
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadros_Quadro_1_S_0_0ddfbfd6.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadros_Quadro_1_S_1_108e6518.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadros_Quadro_1_S_2_02335807.jpg',
      '/assets/aistudio/Lucid_Origin_Crie_uma_imagem_de_hq_com_dois_quadros_Quadro_1_S_3_40e70073.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadrosQuadro_1_Yutto_jovem_guerreiro__0_4c152f83.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadrosQuadro_1_Yutto_jovem_guerreiro__1_53a7e72d.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadrosQuadro_1_Yutto_jovem_guerreiro__2_09a0861f.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_1_2_quadrosQuadro_1_Yutto_jovem_guerreiro__3_b907749f.jpg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2025',
  },

  {
    id: 'ia-cenarios-batalha-aldeia',
    title: 'Ambientes Contrastantes: Campo em Chamas & Aldeia Pacífica',
    subtitle: '8 ilustrações de worldbuilding contrastando caos de guerra e paz ao entardecer',
    category: 'Inteligência Artificial & Computação Visual',
    subject: 'Worldbuilding & Teoria das Cores com IA',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Estudo de ambientação e psicologia das cores opondo dois extremos da narrativa: 4 cenas caóticas de batalha em um campo em chamas e 4 cenas serenas de uma aldeia pacífica ao entardecer ("Um novo destino começava a ser forjado").',
    highlights: [
      '4 quadros de ação caótica com fogo, fumaça densa e movimento dinâmico',
      '4 paisagens pastoris em golden hour retratando esperança e recomeço',
      'Contraste intencional de temperatura de cor para reforçar arcos narrativos',
      'Construção de ambientação visual para abertura e encerramento de capítulos',
    ],
    technologies: ['Lucid Origin', 'Worldbuilding', 'Color Grading', 'Environment Art'],
    diagramImage: '/assets/aistudio/Lucid_Origin_A_chaotic_scene_unfolds_in_a_burning_field_with_f_0_0bcb9a6f.jpg',
    galleryImages: [
      '/assets/aistudio/Lucid_Origin_A_chaotic_scene_unfolds_in_a_burning_field_with_f_0_0bcb9a6f.jpg',
      '/assets/aistudio/Lucid_Origin_A_chaotic_scene_unfolds_in_a_burning_field_with_f_1_b86141ae.jpg',
      '/assets/aistudio/Lucid_Origin_A_chaotic_scene_unfolds_in_a_burning_field_with_f_2_86b61b31.jpg',
      '/assets/aistudio/Lucid_Origin_A_chaotic_scene_unfolds_in_a_burning_field_with_f_3_ebc057b9.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_de_uma_aldeia_pacfica_ao_entardecer_com_cu_0__1__a36eeb32.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_de_uma_aldeia_pacfica_ao_entardecer_com_cu_1_87aba056.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_de_uma_aldeia_pacfica_ao_entardecer_com_cu_2_19d7fc7e.jpg',
      '/assets/aistudio/Lucid_Origin_Imagem_de_uma_aldeia_pacfica_ao_entardecer_com_cu_3_1d7e145c.jpg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2025',
  },

  {
    id: 'ia-epilogo-retratos-emocionais',
    title: 'Epílogo & Retratos Emocionais: "No Fim, Foi o Amor"',
    subtitle: '11 ilustrações finais de desfecho nas ruínas e expressões íntimas de despedida',
    category: 'Inteligência Artificial & Computação Visual',
    subject: 'Storytelling Emocional & Acabamento Artístico',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Coleção com 11 artes conceituais de encerramento da saga: Stella sozinha entre ruínas antigas segurando a espada ao pôr do sol ("No fim, não foi a espada que venceu a escuridão... foi o amor"), pranchas do epílogo e 4 retratos intimistas em tons quentes ("Mesmo que doa... sempre estarei com vocês").',
    highlights: [
      '4 interpretações de Stella nas ruínas ao amanhecer após a batalha final',
      '3 composições de epílogo encerrando o arco de "A Última Lâmina do Amor"',
      '4 ilustrações intimistas em estilo acolhedor transmitindo afeto e memória',
      'Fechamento completo do acervo de 64 imagens únicas geradas no laboratório visual',
    ],
    technologies: ['Lucid Origin', 'Ilustração Emocional', 'Epílogo Visual', 'Direção Criativa'],
    diagramImage: '/assets/aistudio/Lucid_Origin_Stella_stands_alone_amidst_ancient_ruins_gently_g_0_397ca625.jpg',
    galleryImages: [
      '/assets/aistudio/Lucid_Origin_Stella_stands_alone_amidst_ancient_ruins_gently_g_0_397ca625.jpg',
      '/assets/aistudio/Lucid_Origin_Stella_stands_alone_amidst_ancient_ruins_gently_g_1_f6d057fe.jpg',
      '/assets/aistudio/Lucid_Origin_Stella_stands_alone_amidst_ancient_ruins_gently_g_2_d818ad7a.jpg',
      '/assets/aistudio/Lucid_Origin_Stella_stands_alone_amidst_ancient_ruins_gently_g_3_8edaba4a.jpg',
      '/assets/aistudio/Lucid_Origin_Eplogo__A_ltima_Lmina_do_Amor_Imagem_1_2_quadrosQ_1_33bb60ce.jpg',
      '/assets/aistudio/Lucid_Origin_Eplogo__A_ltima_Lmina_do_Amor_Imagem_1_2_quadrosQ_2_52101486.jpg',
      '/assets/aistudio/Lucid_Origin_Eplogo__A_ltima_Lmina_do_Amor_Imagem_1_2_quadrosQ_3_61179e1b.jpg',
      '/assets/aistudio/Lucid_Origin_A_warm_and_intimate_illustration_of_a_person_spea_0__1__bea8f3ce.jpg',
      '/assets/aistudio/Lucid_Origin_A_warm_and_intimate_illustration_of_a_person_spea_1_95cf309c.jpg',
      '/assets/aistudio/Lucid_Origin_A_warm_and_intimate_illustration_of_a_person_spea_2_9d2490a0.jpg',
      '/assets/aistudio/Lucid_Origin_A_warm_and_intimate_illustration_of_a_person_spea_3_9dde40e1.jpg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2025',
  },

  // ============================================================================
  // 6. SEGURANÇA DA INFORMAÇÃO & REDES
  // ============================================================================
  {
    id: 'fortinet-cybersecurity',
    title: 'Capacitação em Cibersegurança Fortinet (14 Módulos)',
    subtitle: 'Estudo aprofundado do programa Getting Started in Cybersecurity 1.0',
    category: 'Segurança da Informação & Redes',
    subject: 'Segurança da Informação & Redes de Computadores',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Síntese e estudo aprofundado da capacitação técnica internacional da Fortinet Technologies. Aborda a evolução e aplicação prática de 14 pilares fundamentais da segurança cibernética corporativa moderna, incluindo arquiteturas Zero Trust, segurança de borda (SASE) e mitigação de ameaças de dia zero.',
    highlights: [
      'NGFW & DPI: Inspeção profunda de pacotes e filtragem na camada de aplicação',
      'Network Access Control (FortiNAC) e microssegmentação de dispositivos IoT/BYOD',
      'Sandboxing (FortiSandbox) e mitigação de ataques Zero-Day alinhados ao MITRE ATT&CK',
      'Web Application Firewall (FortiWeb) contra OWASP Top-10 e injeção de SQL',
      'Secure Email Gateway com autenticação criptográfica SPF, DKIM e DMARC',
      'Arquiteturas ZTNA (Zero Trust) e SASE unificando SD-WAN e Security Service Edge (SSE)',
    ],
    technologies: ['Fortinet', 'Cybersecurity', 'NGFW', 'Zero Trust (ZTNA)', 'SASE', 'SIEM / SOAR'],
    pdfPath: '/assets/aistudio/Getting_Started_in_Cybersecurity_1.0_Lesson_Scripts_2024-JULY_2fe74b36.pdf',
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: 'Julho de 2024',
  },

  // ============================================================================
  // 7. ENCONTRABILIDADE & ARQUITETURA DA INFORMAÇÃO
  // ============================================================================
  {
    id: 'encontrabilidade-mecanismos-busca',
    title: 'Projeto de Encontrabilidade: Mecanismos de Busca Internos',
    subtitle: 'Pesquisa acadêmica sobre indexação, motores de busca e retenção de usuários',
    category: 'Encontrabilidade & Arquitetura da Informação',
    subject: 'Encontrabilidade & Arquitetura da Informação',
    professor: 'Prof. Anderson',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos & Joel Aparecido Brasil (Orientador: Prof. Anderson)',
    description:
      'Artigo acadêmico formal desenvolvido na Faculdade de Tecnologia de Jahu que investiga o impacto dos mecanismos de busca internos no engajamento, na experiência do usuário (UX) e nas taxas de conversão de plataformas web. Analisa a arquitetura de indexadores, motores modernos (Elasticsearch, Algolia e Solr) e compara a busca interna com buscadores públicos.',
    highlights: [
      'Trabalho orientado pelo Prof. Anderson (Fatec Jahu)',
      'Comparativo aprofundado entre buscas internas corporativas e motores externos (Google/Bing)',
      'Análise de algoritmos de ranqueamento, interpretação semântica e tolerância a erros',
      'Métricas de sucesso: redução de atrito, taxa de conversão e análise de termos vazios',
      'Texto integral de 5 páginas disponível em PDF oficial para download',
    ],
    technologies: ['Arquitetura da Informação', 'Elasticsearch', 'Algolia', 'SEO Interno', 'Metodologia Científica'],
    pdfPath: '/assets/aistudio/Mecanismos_de_busca_internos__aea4b923.pdf',
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '11 de Setembro de 2025',
  },

  // ============================================================================
  // 8. LÓGICA DE PROGRAMAÇÃO & ALGORITMOS
  // ============================================================================
  {
    id: 'desafios-logica-algoritmos',
    title: 'Resolução de Desafios Lógicos & Algoritmos de Dedução',
    subtitle: 'Soluções comprovadas para o Teste de Einstein, Torre de Hanói e enigmas clássicos',
    category: 'Lógica de Programação & Algoritmos',
    subject: 'Lógica de Programação & Teoria dos Grafos/Jogos',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description:
      'Compilado prático de exercícios de raciocínio lógico, algoritmos dedutivos e teoria dos jogos realizados no curso. Apresenta o passo a passo com telas das soluções validadas para os enigmas mais renomados da ciência da computação.',
    highlights: [
      'Teste de Einstein: Matriz de 5 casas, cores, nacionalidades, bebidas, cigarros e animais',
      'Torre de Hanói: Algoritmo recursivo com o mínimo de 7 movimentos para 3 discos (2ⁿ - 1)',
      'O Lobo e a Ovelha: Resolução do problema clássico de travessia do rio com restrições mútuas',
      'Festival de Bandas: Satisfação de restrições relacionando horários, estados e estilos musicais',
      'Vizinhança em Perigo: Tabela cruzada de dedução booleana com alarmes, moradores e cores',
    ],
    technologies: ['Lógica Proposicional', 'Recursividade', 'Algoritmos', 'Matrizes de Dedução', 'Teoria dos Jogos'],
    diagramImage: '/assets/aistudio/Teste_de_Einstein_Problema_de_L_gica__3__9c507277.jpeg',
    galleryImages: [
      '/assets/aistudio/Teste_de_Einstein_Problema_de_L_gica__3__9c507277.jpeg',
      '/assets/aistudio/Torre_de_Han_i__1__20cc369a.jpeg',
      '/assets/aistudio/O_Lobo_e_a_Ovelha_e9c9d970.jpeg',
      '/assets/aistudio/Festival_de_Bandas_Problema_de_L_gica__1__34e185a2.jpeg',
      '/assets/aistudio/Vizinhan_a_em_Perigo_39b27883.jpeg',
    ],
    githubUrl: 'https://github.com/Fuyimiya/Fujimiya',
    date: '2024 / 2025',
  },
];
