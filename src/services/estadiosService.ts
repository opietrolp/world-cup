export interface Estadio {
  id: number;
  cidade: string;
  pais: string;
  nome: string;
  capacidade: number;
  descricao: string;
  imagemUrl: string;
  curiosidade: string;
}

export const estadios: Estadio[] = [
  // ==================== ESTADOS UNIDOS ====================
  {
    id: 1,
    cidade: 'Nova York',
    pais: 'EUA',
    nome: 'MetLife Stadium',
    capacidade: 82500,
    descricao: 'O MetLife Stadium é um colosso moderno localizado em East Rutherford, Nova Jersey, a poucos quilômetros de Manhattan. Inaugurado em 2010, custou US$ 1,6 bilhão e foi o estádio mais caro do mundo na época. É o único estádio que é casa de DOIS times da NFL: New York Giants e New York Jets. Para a Copa 2026, passará por reformas e receberá a grande final do torneio. Sua capacidade será expandida para 82.500 lugares. O estádio tem um design inovador com paredes de metal escuro que imitam a pedra local e uma fachada que se ilumina à noite.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=MetLife+Stadium',
    curiosidade: 'Será o palco da grande final da Copa 2026!'
  },
  {
    id: 2,
    cidade: 'Los Angeles',
    pais: 'EUA',
    nome: 'SoFi Stadium',
    capacidade: 70240,
    descricao: 'O SoFi Stadium é uma obra-prima da arquitetura moderna, inaugurado em 2020 com custo de US$ 5 bilhões (o estádio mais caro do mundo!). Localizado em Inglewood, Califórnia, possui um teto transparente semiaberto que cobre tanto o estádio quanto a praça adjacente. O destaque é seu telão duplo de 360 graus que flutua sobre o campo, com 70 mil pés quadrados e 80 milhões de LEDs. Além do futebol americano (Rams e Chargers), o estádio já sediou o Super Bowl LVI e shows do The Rolling Stones e Taylor Swift.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=SoFi+Stadium',
    curiosidade: 'O telão custou US$ 90 milhões!'
  },
  {
    id: 3,
    cidade: 'Dallas',
    pais: 'EUA',
    nome: 'AT&T Stadium',
    capacidade: 80000,
    descricao: 'Conhecido carinhosamente como "Jerry World" (em homenagem ao dono do Dallas Cowboys, Jerry Jones), este estádio é um monumento ao exagero americano. Inaugurado em 2009 com custo de US$ 1,3 bilhão, possui o maior telão do mundo - uma tela de 49 metros de largura por 22 metros de altura, suspensa a 27 metros do campo. O estádio tem portas de vidro retráteis que medem 37 metros de altura - altas o suficiente para um prédio de 5 andares passar por baixo! A capacidade chega a 100.000 pessoas para shows.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=AT%26T+Stadium',
    curiosidade: 'Possui o maior telão do mundo!'
  },
  {
    id: 4,
    cidade: 'Miami',
    pais: 'EUA',
    nome: 'Hard Rock Stadium',
    capacidade: 65326,
    descricao: 'Inaugurado em 1987 como Joe Robbie Stadium, este estádio passou por uma reforma monumental de US$ 500 milhões em 2015-2016. Hoje é um dos estádios mais bonitos da NFL, com sua icônica pérgola nas entradas e toldos que protegem os torcedores do sol da Flórida. Uma curiosidade única: o estádio tem piscinas dentro da área VIP! É casa do Miami Dolphins e já sediou 6 Super Bowls. O local também abriga o Miami Open de tênis, com quadras montadas dentro do estádio.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=Hard+Rock+Stadium',
    curiosidade: 'Tem piscinas para torcedores VIP!'
  },
  {
    id: 5,
    cidade: 'Atlanta',
    pais: 'EUA',
    nome: 'Mercedes-Benz Stadium',
    capacidade: 71000,
    descricao: 'Inaugurado em 2017 com custo de US$ 1,6 bilhão, este estádio é famoso por seu teto retrátil inspirado na câmera fotográfica de uma arma. As oito pétalas se abrem em apenas 8 minutos! O estádio também possui um enorme anel de vídeo de 360 graus chamado "Halo Board", com 305 metros de circunferência. É um dos estádios mais sustentáveis do mundo, com certificação LEED Platinum. O design inclui um ângulo de inclinação íngreme nas arquibancadas, colocando os torcedores muito perto do campo.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=Mercedes-Benz+Stadium',
    curiosidade: 'O teto abre em apenas 8 minutos!'
  },

  // ==================== CANADÁ ====================
  {
    id: 6,
    cidade: 'Toronto',
    pais: 'Canadá',
    nome: 'BMO Field',
    capacidade: 30000,
    descricao: 'Inaugurado em 2007, o BMO Field é o estádio mais antigo dos sediadores norte-americanos. Originalmente construído para o Toronto FC da MLS, passou por uma grande expansão de CAD$ 120 milhões entre 2014-2016, adicionando uma segunda arquibancada e teto sobre grande parte dos assentos. Para a Copa 2026, o estádio receberá uma expansão temporária para aumentar a capacidade. É conhecido por ter uma das torcidas mais apaixonadas da MLS - o setor sul é famoso pelos "Inkredible South Enders" que ficam em pé o jogo todo.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=BMO+Field',
    curiosidade: 'Palco da final da MLS Cup 2016 e 2017!'
  },
  {
    id: 7,
    cidade: 'Vancouver',
    pais: 'Canadá',
    nome: 'BC Place Stadium',
    capacidade: 54500,
    descricao: 'O BC Place é um ícone arquitetônico de Vancouver, inaugurado originalmente para a Expo 86. Seu teto inflável era o maior do mundo quando foi construído - uma membrana de teflon revestida de fibra de vidro sustentada por pressão de ar. Em 2010, o teto rasgou durante uma tempestade de neve (!), e o estádio passou por uma reforma de CAD$ 514 milhões, ganhando um teto retrátil operado por cabos - o maior do mundo. Foi palco das cerimônias de abertura e encerramento das Olimpíadas de Inverno de 2010.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=BC+Place+Stadium',
    curiosidade: 'Tem o maior telão do Canadá!'
  },

  // ==================== MÉXICO ====================
  {
    id: 8,
    cidade: 'Cidade do México',
    pais: 'México',
    nome: 'Estádio Azteca',
    capacidade: 87000,
    descricao: 'O lendário Estádio Azteca é um monumento histórico do futebol mundial. Inaugurado em 1966, foi o primeiro estádio a sediar duas finais de Copa do Mundo (1970 e 1986) e em 2026 se tornará o primeiro a sediar TRÊS! Foi palco do "Jogo do Século" (Itália x Alemanha Ocidental, 4x3 na semifinal de 1970) e do gol de mão de Maradona em 1986. O estádio está construído sobre terreno vulcânico e tem uma rampa de acesso icônica. A altitude de 2.240 metros é um desafio para times visitantes. O Museu do Futebol dentro do estádio é imperdível.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=Estadio+Azteca',
    curiosidade: 'Palco do "Jogo do Século" em 1970!'
  },
  {
    id: 9,
    cidade: 'Monterrey',
    pais: 'México',
    nome: 'Estádio BBVA',
    capacidade: 53500,
    descricao: 'Conhecido como "El Gigante de Acero" (O Gigante de Aço), o Estádio BBVA é uma obra-prima da arquitetura moderna mexicana. Inaugurado em 2015 com custo de US$ 200 milhões, sua estrutura é dominada por um enorme arco de aço de 160 metros de comprimento que sustenta o teto - inspirando seu apelido. O estádio tem uma fachada de vidro que se ilumina à noite com as cores do time local (azul e branco). Foi eleito o estádio mais bonito da América Latina por várias publicações. A acústica é famosa por amplificar o som da torcida.',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=Estadio+BBVA',
    curiosidade: 'Eleito o estádio mais bonito da América Latina!'
  },
  {
    id: 10,
    cidade: 'Guadalajara',
    pais: 'México',
    nome: 'Estádio Akron',
    capacidade: 46800,
    descricao: 'O Estádio Akron (originalmente Estádio Omnilife) foi inaugurado em 2010 e é casa do Club Deportivo Guadalajara (Chivas). É um dos estádios mais tecnológicos e sustentáveis do México, com painéis solares que geram parte da energia consumida e um sistema de captação de água da chuva para irrigação. O design exterior lembra um vulcão - uma homenagem à paisagem de Guadalajara. O estádio tem uma curiosidade única: os vestiários dos visitantes foram propositalmente colocados ao lado da área mais barulhenta da torcida local para intimidar os adversários!',
    imagemUrl: 'https://placehold.co/800x400/1a2a4a/FFD700?text=Estadio+Akron',
    curiosidade: 'Vestiários dos visitantes ficam perto da torcida mais barulhenta!'
  }
];

export function getEstadiosByPais(pais: string): Estadio[] {
  return estadios.filter(e => e.pais === pais);
}

export function getAllEstadios(): Estadio[] {
  return estadios;
}