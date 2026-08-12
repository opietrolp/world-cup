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
    descricao: 'Localizado em East Rutherford, Nova Jersey, o MetLife Stadium é um dos maiores estádios dos Estados Unidos. Inaugurado em 2010, é a casa do New York Giants e do New York Jets, da NFL. Durante a Copa do Mundo de 2026, será o palco da grande final do torneio.',
    imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Metlife_stadium_%28Aerial_view%29.jpg',
    curiosidade: 'Será o estádio da final da Copa do Mundo de 2026, a primeira final realizada em solo americano desde 1994.'
  },

  {
    id: 2,
    cidade: 'Los Angeles',
    pais: 'EUA',
    nome: 'SoFi Stadium',
    capacidade: 70240,
    descricao: 'Inaugurado em 2020, o SoFi Stadium é considerado um dos estádios mais modernos do mundo. Localizado em Inglewood, na Califórnia, possui uma cobertura translúcida e um enorme telão suspenso em 360 graus. A arena receberá partidas da Copa do Mundo de 2026.',
    imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/SoFi_Stadium_2023.jpg',
    curiosidade: 'Com custo estimado em cerca de US$ 5 bilhões, está entre os estádios mais caros já construídos.'
  },

  {
    id: 3,
    cidade: 'Dallas',
    pais: 'EUA',
    nome: 'AT&T Stadium',
    capacidade: 80000,
    descricao: 'Localizado em Arlington, no Texas, o AT&T Stadium é a casa do Dallas Cowboys desde 2009. A arena é conhecida por sua estrutura moderna e pelo enorme telão suspenso acima do gramado. Também receberá partidas da Copa do Mundo de 2026.',
    imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Arlington_June_2020_4_%28AT%26T_Stadium%29.jpg',
    curiosidade: 'Em grandes eventos, sua capacidade pode ultrapassar 100 mil espectadores.'
  },

  {
    id: 4,
    cidade: 'Miami',
    pais: 'EUA',
    nome: 'Hard Rock Stadium',
    capacidade: 65326,
    descricao: 'O Hard Rock Stadium está localizado em Miami Gardens, na Flórida, e é a casa do Miami Dolphins. Inaugurado em 1987, já recebeu grandes eventos esportivos e shows internacionais. A arena será uma das sedes da Copa do Mundo de 2026.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/lI0wt4HKY77owVf5ufiaED0auUOPhOxwFROSHPrqeRXO7MnSSk7lVLWpqkoTvM9HVekHu2dUxRez6QiT1cIIG_gwbIdcTCzaZzrg8CvyjKYVhvndLfppj-K3o9-QUacwhNgspN82wi7tccT0f9w92Sk3492Yvrd3H-xV-jUSyLxtyGINIQxau7czMfGMbpeK?purpose=fullsize',
    curiosidade: 'Já recebeu seis edições do Super Bowl, uma das maiores marcas da NFL.'
  },
  {
    id: 5,
    cidade: 'Atlanta',
    pais: 'EUA',
    nome: 'Mercedes-Benz Stadium',
    capacidade: 71000,
    descricao: 'Inaugurado em 2017, o Mercedes-Benz Stadium é um dos estádios mais modernos dos Estados Unidos. Sua arquitetura é marcada pelo teto retrátil em formato de pétalas e pelo enorme painel circular interno. A arena receberá partidas da Copa do Mundo de 2026.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/DNmOgshGdsHhnIJzPaFuryluNmZy4qEw6W0ynXojtHbBT2DjeP_W4qMqEkBvelzkQL6FnIX4pmAzuCpLAN_stkn64-42CIirv0fvpTke2Aky7kObFJlH3mxqtrhz3tqsyeyUgLWGcgtJBYWREC3UrKBqZ2MXBWGUn7OTv2UIfVhZke2p_AnbDpzMhiz30gBZ?purpose=fullsize',
    curiosidade: 'O teto retrátil do estádio pode ser completamente aberto em cerca de oito minutos.'
  },

  {
    id: 6,
    cidade: 'Houston',
    pais: 'EUA',
    nome: 'NRG Stadium',
    capacidade: 72220,
    descricao: 'Localizado em Houston, no Texas, o NRG Stadium foi inaugurado em 2002. O estádio é conhecido por sua estrutura moderna e pelo teto retrátil, que permite a realização de eventos em diferentes condições climáticas. Será uma das sedes da Copa do Mundo de 2026.',
    imagemUrl: 'https://project-images-2018.s3.amazonaws.com/_AUTOx1084_fit_center-center_none/1325272667-ReliantStadium4.jpg',
    curiosidade: 'Foi o primeiro estádio da NFL a contar com um teto retrátil.'
  },

  {
    id: 7,
    cidade: 'Filadélfia',
    pais: 'EUA',
    nome: 'Lincoln Financial Field',
    capacidade: 69596,
    descricao: 'Desde 2003, o Lincoln Financial Field é a casa do Philadelphia Eagles. O estádio possui instalações modernas e está entre os principais centros esportivos da costa leste dos Estados Unidos. Também receberá partidas da Copa do Mundo de 2026.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/2bOZakI4L_uhLn1OQxX-Y-NNWxAYemrGVU15rfeqZOU2yIlRcIukh6-oVmnWDjjpfLYHTtEOBEGKD3u-z__iT6u8W--m1Sk4xX0InYcJadvIkfuAIKJOzjx-oW3hUnmEblAgKuyMd_Xss9T2JDVjrQausghXnRZ-ctLDQ7aSGOD5CinPpqK4uLbabX5YabNl?purpose=fullsize',
    curiosidade: 'É conhecido pelos torcedores como "The Linc".'
  },

  {
    id: 8,
    cidade: 'Seattle',
    pais: 'EUA',
    nome: 'Lumen Field',
    capacidade: 69000,
    descricao: 'O Lumen Field está localizado em Seattle e foi inaugurado em 2002. O estádio é famoso pela atmosfera criada pela torcida e por sua excelente acústica. Será uma das sedes norte-americanas da Copa do Mundo de 2026.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/rNrGvgt6sjj1GjOATzeO0vTjJA25khDStyw1cww6LLjcS21kOUU1nR2KxRd064VeS3YRHHbgEdfDCCFupnjbHBy4CzkJ1pBxqzLTPtfhopTQnaZ6mRf2l-PJLnDHHoqCErH8hEDRvRtdChzDyjkWBjx3LTgw7jtty91Kizxc2SPRotUQZJbd54m2NQBrK1LH?purpose=fullsize',
    curiosidade: 'A torcida do Seattle Seahawks já estabeleceu recordes de ruído em eventos esportivos.'
  },
  {
    id: 9,
    cidade: 'Santa Clara',
    pais: 'EUA',
    nome: "Levi's Stadium",
    capacidade: 68500,
    descricao: 'Localizado em Santa Clara, na Califórnia, o Levi\'s Stadium é a casa do San Francisco 49ers desde 2014. O estádio foi projetado com foco em sustentabilidade e tecnologia, sendo um dos mais modernos dos Estados Unidos. Em 2026, receberá partidas da Copa do Mundo.',
    imagemUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Levi%27s_Stadium_in_February_2016_prior_to_Super_Bowl_50_%2824398261729%29.jpg',
    curiosidade: 'Foi o palco do Super Bowl 50, disputado em 2016.'
  },

  {
    id: 10,
    cidade: 'Kansas City',
    pais: 'EUA',
    nome: 'Arrowhead Stadium',
    capacidade: 76416,
    descricao: 'Inaugurado em 1972, o Arrowhead Stadium é um dos estádios mais tradicionais dos Estados Unidos. Ele é a casa do Kansas City Chiefs e é reconhecido pela atmosfera intensa criada pelos torcedores. A arena receberá partidas da Copa do Mundo de 2026.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/Ur0JVtGYwZ71XzzvurmR0ZqfTyp4VrwMVjJb4ZlWwPlW_54NgyJqsWdrxfceCvIheSv1SVZ3a1XvcqXUjPVO_ccH4Dk1dlNIpdTiW14teSqUGcwcpBffP2S9BdQp3qXUD2dQb22n60CCviAkREKkxelFr22Qvo6L_7uByNkmlaUaUBKjsfUtsVw5Wuud81pR?purpose=fullsize',
    curiosidade: 'Já registrou um dos maiores níveis de ruído de torcida da história do esporte.'
  },

  {
    id: 11,
    cidade: 'Boston',
    pais: 'EUA',
    nome: 'Gillette Stadium',
    capacidade: 65878,
    descricao: 'Situado em Foxborough, próximo a Boston, o Gillette Stadium foi inaugurado em 2002. A arena é a casa do New England Patriots, da NFL, e do New England Revolution, da MLS. Também será uma das sedes da Copa do Mundo de 2026.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/X39gPRbfVqREva-s0mHmDfKplxiLvtl9HOxXkuTudL3RF1FxhqA_zUrM7HB1MS0Jg4sNL-LTia0sY4poDQgLOIyKRb-_PmXBa9kFvIvegRT0uIlX_VNc6duiTj8qSDfYKkwUcxPGfeTTCxQi1zgMigmPTXBiRM2u5Gpdbt9tOZJGuHlFSm5ZmWmviMCG5U0M?purpose=fullsize',
    curiosidade: 'É um dos poucos estádios dos Estados Unidos que abriga equipes da NFL e da MLS.'
  },

  {
    id: 12,
    cidade: 'Toronto',
    pais: 'Canadá',
    nome: 'BMO Field',
    capacidade: 30000,
    descricao: 'Inaugurado em 2007, o BMO Field é o principal estádio de futebol de Toronto e a casa do Toronto FC. A arena foi construída originalmente para o futebol e receberá partidas da Copa do Mundo de 2026. Sua capacidade será ampliada temporariamente durante o torneio.',
    imagemUrl: 'https://static2.gensler.com/uploads/image/65575/project_BMO_large_01_1475515240.jpg',
    curiosidade: 'Recebeu as finais da MLS Cup em 2016 e 2017.'
  },

  {
    id: 13,
    cidade: 'Vancouver',
    pais: 'Canadá',
    nome: 'BC Place Stadium',
    capacidade: 54500,
    descricao: 'Possui um dos maiores tetos retráteis do mundo.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/oROoIB2lf-jofJ7jsT0y-uceKbz7bFpxyejcp93swa7EMtCK7zFCtWJPSk-DDbH77SRq3ACDYb1zTzYMB07MQY_xPvGQQN8TdDP0BvxuB9oIjzQX87yTSR_wkxIabAUhOkLzXjTfA8ScmlysL1T_WcTSYWXAwQLmoR3IO2S2bUxDmJUGP6OnWmI8nZ0dO53V?purpose=fullsize',
    curiosidade: 'Recebeu as Olimpíadas de Inverno de 2010.'
  },

  // ==================== MÉXICO ====================

  {
    id: 14,
    cidade: 'Cidade do México',
    pais: 'México',
    nome: 'Estádio Azteca',
    capacidade: 87000,
    descricao: 'Um dos estádios mais históricos do futebol mundial.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/49SuSXMfGpTOgfH8nwnG7hZAoiixSCh0ujfaTCfBeIN67gqOYsuJCU8Q_CgbDbyWcAZkn6SWrrpzUy4buUSh89BFUq_1TeUPZD-w-WIrOvm6LA-8Jrp_hgAvwV5MbVM9UJ5mDBJW39RLQctciRiOOw1s7n7EkbhFOuGxHMFdueiRt5yGg-dR_dSJ7Re-JbES?purpose=fullsize',
    curiosidade: 'Será o primeiro estádio a receber jogos de três Copas.'
  },

  {
    id: 15,
    cidade: 'Monterrey',
    pais: 'México',
    nome: 'Estádio BBVA',
    capacidade: 53500,
    descricao: 'Conhecido como El Gigante de Acero.',
    imagemUrl: '',
    curiosidade: 'É um dos estádios mais modernos da América Latina.'
  },

  {
    id: 16,
    cidade: 'Guadalajara',
    pais: 'México',
    nome: 'Estádio Akron',
    capacidade: 46800,
    descricao: 'Casa do Club Deportivo Guadalajara.',
    imagemUrl: 'https://images.openai.com/static-rsc-4/qhmzzVdmSst7PkCDmhUdDBig-Ytoa-3SYztk2ROG_-knle-l9QqeiODlIjXipuaTBL92zS9ppX-or_MACVvRaXYRhvXlsqtyINkU10gGPgM5EVsCW13oidvuNvjNuyWhQUiaFR-JiTrq4Pu8aPv2Qggu4c8NzClf3Wxh4odXC4DNY-NK3HNK47MQ2qK8ZXFV?purpose=fullsize',
    curiosidade: 'Seu design externo lembra um vulcão.'
  }
];

export function getEstadiosByPais(pais: string): Estadio[] {
  return estadios.filter(e => e.pais === pais);
}

export function getAllEstadios(): Estadio[] {
  return estadios;
}