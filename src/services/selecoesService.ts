import selecoesData from '../data/selecoes.json';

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
    grupo?: string | null;
}

// O JSON tem a estrutura { success, data }
const selecoes: Selecao[] = (selecoesData as any).data || selecoesData;

export function getTodasSelecoes(): Selecao[] {
    return selecoes;
}

export function getSelecaoPorId(id: number): Selecao | undefined {
    return selecoes.find(s => s.id === id);
}

export function getSelecoesPorConfederacao(confederacao: string): Selecao[] {
    return selecoes.filter(s => s.confederacao === confederacao);
}