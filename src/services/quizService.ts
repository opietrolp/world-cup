import perguntasData from '../data/perguntas.json';

export interface Pergunta {
    id: number;
    texto: string;
    opcoes: string[];
    respostaCorreta: number;
    categoria: string;
    nivel: string;
    explicacao: string;
    tempo: number;
}

const perguntas: Pergunta[] = perguntasData as Pergunta[];

export function getPerguntasPorNivel(nivel: string): Pergunta[] {
    return perguntas.filter(p => p.nivel === nivel);
}

export function getPerguntaAleatoriaPorNivel(nivel: string): Pergunta | null {
    const perguntasNivel = getPerguntasPorNivel(nivel);
    if (perguntasNivel.length === 0) return null;
    const indice = Math.floor(Math.random() * perguntasNivel.length);
    return perguntasNivel[indice];
}