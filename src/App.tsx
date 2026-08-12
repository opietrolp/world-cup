import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';
import { Home } from './pages/Home/Home';
import { Selecoes } from './pages/Selecoes/Selecoes';
import { Selecao } from './pages/Selecao/Selecao';
import { Quiz } from './pages/Quiz/Quiz';
import { Ranking } from './pages/Ranking/Ranking';
import { Multiplayer } from './pages/Multiplayer/Multiplayer';
import { Login } from './pages/Login/Login';
import './styles/global.css';
import { Chaveamento } from './pages/chaveamento/chaveamento';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="loading-container"><div className="loader"></div></div>;
  }

  if (!user) {
    const currentPath = window.location.pathname + window.location.search;
    return <Navigate to={`/login?redirect=${encodeURIComponent(currentPath)}`} replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/selecoes" element={<PrivateRoute><Selecoes /></PrivateRoute>} />
        <Route path="/selecao/:id" element={<PrivateRoute><Selecao /></PrivateRoute>} />
        <Route path="/quiz" element={<PrivateRoute><Quiz /></PrivateRoute>} />
        <Route path="/ranking" element={<PrivateRoute><Ranking /></PrivateRoute>} />
        <Route path="/multiplayer" element={<PrivateRoute><Multiplayer /></PrivateRoute>} />
        <Route path="/chaveamento" element={<PrivateRoute><Chaveamento /></PrivateRoute>} />

      </Routes>
    </BrowserRouter>
  );
}

export default App; 