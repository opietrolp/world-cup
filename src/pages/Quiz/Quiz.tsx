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
  const [sequencia, setSequencia] = useState(0);
  const [tempoRestante, setTempoRestante] = useState(15);
  const [respondeu, setRespondeu] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackTipo, setFeedbackTipo] = useState<'success' | 'error' | ''>('');
  const [jogoFinalizado, setJogoFinalizado] = useState(false);
  const [multiplicador, setMultiplicador] = useState(1);
  const [salvando, setSalvando] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (saved) setNickname(saved);
  }, []);

  const getTempoPorNivel = (nivel: string): number => {
    const tempos: Record<string, number> = {
      'facil': 10,
      'medio': 15,
      'dificil': 25,
      'impossivel': 40
    };
    return tempos[nivel] || 15;
  };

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
    setSequencia(0);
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

    // Define o tempo baseado no nível
    const tempo = getTempoPorNivel(nivelAtual);

    setPerguntaAtual({
      ...novaPergunta,
      tempo: tempo
    });
    setRespondeu(false);
    setFeedback('');
    setFeedbackTipo('');
    setTempoRestante(tempo);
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
      setSequencia(prev => prev + 1);
      setFeedback(`✅ Correto! +${pontosGanhos} pontos`);
      setFeedbackTipo('success');

      setTimeout(() => {
        carregarNovaPergunta();
      }, 1500);
    } else {
      const novasVidas = vidas - 1;
      setVidas(novasVidas);
      setErros(prev => prev + 1);
      setSequencia(0);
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

  const voltarHome = () => {
    navigate('/');
  };

  if (!nickname) {
    return (
      <div className={`quiz-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <div className="quiz-error">
          <div className="quiz-error-icon">⚠️</div>
          <h2>Nickname não definido</h2>
          <p>Volte para a página inicial e digite seu nickname.</p>
          <button className="quiz-btn-primary" onClick={voltarHome}>Voltar</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`quiz-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
      {/* Header */}
      <header className="quiz-header">
        <div className="quiz-header-content">
          <button className="quiz-btn-back" onClick={voltarHome}>
            <span className="btn-back-icon">←</span>
            <span>Voltar</span>
          </button>
          <h1 className="quiz-title">
            <span className="quiz-title-icon">🧠</span>
            <span>Quiz Solo</span>
          </h1>
          <div className="quiz-header-right">
            <button className="quiz-theme-toggle" onClick={toggleTheme}>
              {isDark ? '☀️' : '🌙'}
            </button>
            <div className="quiz-user-badge">
              <span className="quiz-user-icon">👤</span>
              <span className="quiz-user-name">{nickname}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Seleção de níveis */}
      {!jogoIniciado && !jogoFinalizado && (
        <div className="quiz-niveis">
          <div className="quiz-niveis-content">
            <h2 className="quiz-niveis-title">Escolha seu nível</h2>
            <div className="quiz-niveis-grid">
              <div className="quiz-nivel-card facil" onClick={() => selecionarNivel('facil')}>
                <div className="quiz-nivel-icon">🌱</div>
                <h3>Fácil</h3>
                <p>10 segundos por pergunta</p>
                <span className="quiz-nivel-badge">+100 pts</span>
              </div>
              <div className="quiz-nivel-card medio" onClick={() => selecionarNivel('medio')}>
                <div className="quiz-nivel-icon">⚡</div>
                <h3>Médio</h3>
                <p>15 segundos por pergunta</p>
                <span className="quiz-nivel-badge">+250 pts</span>
              </div>
              <div className="quiz-nivel-card dificil" onClick={() => selecionarNivel('dificil')}>
                <div className="quiz-nivel-icon">🔥</div>
                <h3>Difícil</h3>
                <p>25 segundos por pergunta</p>
                <span className="quiz-nivel-badge">+500 pts</span>
              </div>
              <div className="quiz-nivel-card impossivel" onClick={() => selecionarNivel('impossivel')}>
                <div className="quiz-nivel-icon">💀</div>
                <h3>Impossível</h3>
                <p>40 segundos por pergunta</p>
                <span className="quiz-nivel-badge">+1000 pts</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Jogo */}
      {jogoIniciado && perguntaAtual && (
        <div className="quiz-game">
          <div className="quiz-game-content">
            {/* Status Bar */}
            <div className="quiz-status">
              <div className="quiz-vidas">
                {[...Array(3)].map((_, i) => (
                  <span key={i} className={i < vidas ? 'vida-ativa' : 'vida-inativa'}>❤️</span>
                ))}
              </div>
              <div className="quiz-pontuacao">
                <span className="quiz-pontuacao-icon">🏆</span>
                <span className="quiz-pontuacao-valor">{pontuacao} pts</span>
              </div>
              <div className="quiz-sequencia">
                {sequencia > 0 && (
                  <span className="quiz-sequencia-text">🔥 {sequencia} acerto{sequencia !== 1 ? 's' : ''} seguido{sequencia !== 1 ? 's' : ''}</span>
                )}
              </div>
            </div>

            {/* Timer */}
            <div className="quiz-timer">
              <div className={`quiz-timer-circle ${tempoRestante <= 3 ? 'danger' : ''}`}>
                <span>{tempoRestante}</span>
              </div>
            </div>

            {/* Nível e Tempo */}
            <div className="quiz-info-bar">
              <span className="quiz-info-nivel">🎯 {nivelSelecionado}</span>
              <span className="quiz-info-tempo">⏱️ {getTempoPorNivel(nivelSelecionado)}s</span>
            </div>

            {/* Categoria */}
            <div className="quiz-categoria">
              <span>{perguntaAtual.categoria}</span>
            </div>

            {/* Pergunta */}
            <div className="quiz-pergunta">
              <h2>{perguntaAtual.texto}</h2>
            </div>

            {/* Opções */}
            <div className="quiz-opcoes">
              {perguntaAtual.opcoes.map((opcao, idx) => (
                <button
                  key={idx}
                  className={`quiz-opcao ${respondeu ? 'disabled' : ''}`}
                  onClick={() => responder(idx)}
                  disabled={respondeu}
                >
                  <span className="quiz-opcao-letra">{String.fromCharCode(65 + idx)}</span>
                  <span className="quiz-opcao-texto">{opcao}</span>
                </button>
              ))}
            </div>

            {/* Feedback */}
            {feedback && (
              <div className={`quiz-feedback ${feedbackTipo}`}>
                {feedback}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Resultado */}
      {jogoFinalizado && (
        <div className="quiz-resultado">
          <div className="quiz-resultado-content">
            <div className="quiz-resultado-trofeu">🏆</div>
            <h2>Quiz Finalizado!</h2>
            <div className="quiz-resultado-stats">
              <div className="quiz-resultado-pontos">{pontuacao} pontos</div>
              <div className="quiz-resultado-acertos">✅ Acertos: {acertos}</div>
              <div className="quiz-resultado-erros">❌ Erros: {erros}</div>
              <div className="quiz-resultado-nivel">🎯 Nível: {nivelSelecionado}</div>
              {sequencia > 0 && (
                <div className="quiz-resultado-sequencia">🔥 Melhor sequência: {sequencia}</div>
              )}
            </div>
            <button className="quiz-btn-primary" onClick={reiniciar}>Jogar Novamente</button>
            <button className="quiz-btn-secondary" onClick={voltarHome}>Voltar ao Início</button>
          </div>
        </div>
      )}
    </div>
  );
}