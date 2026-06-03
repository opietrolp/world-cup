import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home/Home';
import { Selecoes } from './pages/Selecoes/Selecoes';
import { Selecao } from './pages/Selecao/Selecao';
import { Quiz } from './pages/Quiz/Quiz';
import { Ranking } from './pages/Ranking/Ranking';
import { Multiplayer } from './pages/Multiplayer/Multiplayer';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/selecoes" element={<Selecoes />} />
        <Route path="/selecao/:id" element={<Selecao />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/multiplayer" element={<Multiplayer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;