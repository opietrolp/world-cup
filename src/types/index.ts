export interface Selecao {
  id: number;
  nome: string;
  nomeIngles: string;
  sigla: string;
  confederacao: string;
  titulosMundiais: number;
  tecnico: string;
  capitao: string;
  fundacao: number;
  bandeiraUrl: string;
  descricao: string;
}

export interface RankingEntry {
  id?: string;
  nickname: string;
  pontuacao: number;
  acertos: number;
  erros: number;
  nivel: string;
  data_jogo: Date;
}

export interface Pergunta {
  id: number;
  texto: string;
  opcoes: string[];
  respostaCorreta: number;
  categoria: 'futebol' | 'matematica';
  nivel: 'facil' | 'medio' | 'dificil' | 'impossivel';
  explicacao: string;
  tempo: number;
}