import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getPerguntaAleatoriaPorNivel } from '../../services/quizService';
import type { Pergunta } from '../../services/quizService';
import './Quiz.css';

export function Quiz() {
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [jogoIniciado, setJogoIniciado] = useState(false);
  const [nivelSelecionado, setNivelSelecionado] = useState('');
  const [perguntaAtual, setPerguntaAtual] = useState<Pergunta | null>(null);
  const [pontuacao, setPontuacao] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);
  const [vidas, setVidas] = useState(3);
  const [sequencia, setSequencia] = useState(0);  // 👈 ADICIONADO
  const [tempoRestante, setTempoRestante] = useState(15);
  const [respondeu, setRespondeu] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackTipo, setFeedbackTipo] = useState<'success' | 'error' | ''>('');
  const [jogoFinalizado, setJogoFinalizado] = useState(false);
  const [multiplicador, setMultiplicador] = useState(1);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (saved) setNickname(saved);
  }, []);

  const selecionarNivel = (nivel: string) => {
    const pontosPorNivel: Record<string, number> = {
      'facil': 100,
      'medio': 250,
      'dificil': 500,
      'impossivel': 1000
    };
    setMultiplicador(pontosPorNivel[nivel]);
    setNivelSelecionado(nivel);
    setJogoIniciado(true);
    setJogoFinalizado(false);
    setPontuacao(0);
    setAcertos(0);
    setErros(0);
    setVidas(3);
    setSequencia(0);  // 👈 RESETA SEQUÊNCIA
    setRespondeu(false);
    carregarNovaPergunta(nivel);
  };

  const carregarNovaPergunta = (nivel?: string) => {
    const nivelAtual = nivel || nivelSelecionado;
    const novaPergunta = getPerguntaAleatoriaPorNivel(nivelAtual);

    if (!novaPergunta) {
      console.error('Nenhuma pergunta encontrada para o nível:', nivelAtual);
      setFeedback('Erro: Nenhuma pergunta disponível para este nível!');
      setFeedbackTipo('error');
      return;
    }

    setPerguntaAtual(novaPergunta);
    setRespondeu(false);
    setFeedback('');
    setFeedbackTipo('');
    setTempoRestante(novaPergunta.tempo);
  };

  useEffect(() => {
    if (!jogoIniciado || respondeu || jogoFinalizado || !perguntaAtual) return;

    const timer = setInterval(() => {
      setTempoRestante(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          responder(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [jogoIniciado, respondeu, jogoFinalizado, perguntaAtual]);

  const responder = (opcaoIndex: number) => {
    if (respondeu) return;
    if (!perguntaAtual) return;

    setRespondeu(true);

    const isCorrect = opcaoIndex === perguntaAtual.respostaCorreta;

    if (isCorrect) {
      const pontosGanhos = multiplicador;
      setPontuacao(prev => prev + pontosGanhos);
      setAcertos(prev => prev + 1);
      setSequencia(prev => prev + 1);  // 👈 AUMENTA SEQUÊNCIA
      setFeedback(`✅ Correto! +${pontosGanhos} pontos`);
      setFeedbackTipo('success');

      setTimeout(() => {
        carregarNovaPergunta();
      }, 1500);
    } else {
      const novasVidas = vidas - 1;
      setVidas(novasVidas);
      setErros(prev => prev + 1);
      setSequencia(0);  // 👈 RESETA SEQUÊNCIA QUANDO ERRA

      const respostaCorreta = perguntaAtual.opcoes[perguntaAtual.respostaCorreta];
      setFeedback(`❌ Errado! A resposta certa era: ${respostaCorreta}. ${perguntaAtual.explicacao}`);
      setFeedbackTipo('error');

      if (novasVidas <= 0) {
        setTimeout(() => finalizarJogo(), 2000);
        return;
      }

      setTimeout(() => {
        carregarNovaPergunta();
      }, 2000);
    }
  };

  const finalizarJogo = async () => {
    setJogoIniciado(false);
    setJogoFinalizado(true);

    if (nickname && pontuacao > 0 && !salvando) {
      setSalvando(true);
      try {
        await addDoc(collection(db, 'ranking_solo'), {
          nickname: nickname,
          pontuacao: pontuacao,
          acertos: acertos,
          erros: erros,
          sequencia: sequencia,
          nivel: nivelSelecionado,
          data_jogo: new Date()
        });
        console.log('✅ Pontuação salva no ranking!');
      } catch (error) {
        console.error('❌ Erro ao salvar pontuação:', error);
      }
      setSalvando(false);
    }
  };

  const reiniciar = () => {
    setJogoFinalizado(false);
    setNivelSelecionado('');
    setPontuacao(0);
    setAcertos(0);
    setErros(0);
    setVidas(3);
    setSequencia(0);
    setPerguntaAtual(null);
    setFeedback('');
    setFeedbackTipo('');
  };

  if (!nickname) {
    return (
      <div className="quiz-container">
        <div className="error-card">
          <div className="error-icon">⚠️</div>
          <h2>Nickname não definido</h2>
          <p>Volte para a página inicial e digite seu nickname.</p>
          <button className="btn-primary" onClick={() => navigate('/')}>Voltar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <button className="btn-back" onClick={() => navigate('/')}>← Voltar</button>
        <h1>🧠 Quiz Solo</h1>
        <div className="nickname-badge">👤 {nickname}</div>
      </div>

      {!jogoIniciado && !jogoFinalizado && (
        <div className="niveis-container">
          <h2>Escolha seu nível</h2>
          <div className="cards-grid">
            <div className="nivel-card facil" onClick={() => selecionarNivel('facil')}>
              <div className="nivel-icon">🌱</div>
              <h3>Fácil</h3>
              <p>Perguntas • 15s</p>
              <span className="badge">+100 pts</span>
            </div>
            <div className="nivel-card medio" onClick={() => selecionarNivel('medio')}>
              <div className="nivel-icon">⚡</div>
              <h3>Médio</h3>
              <p>Perguntas • 12s</p>
              <span className="badge">+250 pts</span>
            </div>
            <div className="nivel-card dificil" onClick={() => selecionarNivel('dificil')}>
              <div className="nivel-icon">🔥</div>
              <h3>Difícil</h3>
              <p>Perguntas • 10s</p>
              <span className="badge">+500 pts</span>
            </div>
            <div className="nivel-card impossivel" onClick={() => selecionarNivel('impossivel')}>
              <div className="nivel-icon">💀</div>
              <h3>Impossível</h3>
              <p>Perguntas • 8s</p>
              <span className="badge">+1000 pts</span>
            </div>
          </div>
        </div>
      )}

      {jogoIniciado && perguntaAtual && (
        <div className="quiz-game">
          <div className="status-bar">
            <div className="vidas">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={i < vidas ? 'vida ativa' : 'vida'}>❤️</span>
              ))}
            </div>
            <div className="pontuacao">🏆 {pontuacao} pts</div>
            <div className="sequencia">
              {sequencia > 0 && <span>🔥 {sequencia} acerto{sequencia !== 1 ? 's' : ''} seguido{sequencia !== 1 ? 's' : ''}</span>}
            </div>
          </div>

          <div className="timer">
            <div className={`timer-circle ${tempoRestante <= 3 ? 'danger' : ''}`}>
              <span>{tempoRestante}</span>
            </div>
          </div>

          <div className="categoria-tag">{perguntaAtual.categoria}</div>

          <div className="pergunta-card">
            <h2>{perguntaAtual.texto}</h2>
          </div>

          <div className="opcoes-grid">
            {perguntaAtual.opcoes.map((opcao, idx) => (
              <button
                key={idx}
                className={`opcao-btn ${respondeu ? 'disabled' : ''}`}
                onClick={() => responder(idx)}
                disabled={respondeu}
              >
                <span className="opcao-letra">{String.fromCharCode(65 + idx)}</span>
                <span className="opcao-texto">{opcao}</span>
              </button>
            ))}
          </div>

          {feedback && (
            <div className={`feedback ${feedbackTipo}`}>
              {feedback}
            </div>
          )}
        </div>
      )}

      {jogoFinalizado && (
        <div className="resultado-container">
          <div className="trofeu">🏆</div>
          <h2>Quiz Finalizado!</h2>
          <div className="resultado-stats">
            <div className="resultado-pontos">{pontuacao} pontos</div>
            <div className="resultado-acertos">✅ Acertos: {acertos}</div>
            <div className="resultado-erros">❌ Erros: {erros}</div>
            <div className="resultado-nivel">🎯 Nível: {nivelSelecionado}</div>
          </div>
          <button className="btn-primary" onClick={reiniciar}>Jogar Novamente</button>
          <button className="btn-secondary" onClick={() => navigate('/')}>Voltar ao Início</button>
        </div>
      )}
    </div>
  );
}