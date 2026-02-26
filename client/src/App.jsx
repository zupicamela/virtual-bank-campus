import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Dodajemo loading da sprečimo rani redirect

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    console.log("Provera localStorage:", savedUser); // Da vidimo šta imamo u localStorage
    setLoading(false); // Završeno čitanje iz localStorage
  }, []);

  // Dok ne saznamo da li je korisnik ulogovan, ne prikazujemo ništa (ili spinner)
  if (loading) return <div className="h-screen flex items-center justify-center">Učitavanje...</div>;

  return (
    <Router>
      <Routes>
        {/* LOGIN: Ako je ulogovan, beži na dashboard */}
        <Route 
          path="/login" 
          element={!user ? <Login onLoginSuccess={(u) => setUser(u)} /> : <Navigate to="/dashboard" />} 
        />
        
        {/* REGISTER: Ako je ulogovan, beži na dashboard */}
        <Route 
          path="/register" 
          element={!user ? <Register /> : <Navigate to="/dashboard" />} 
        />
        
        {/* DASHBOARD: Ako nije ulogovan, beži na login */}
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard /> : <Navigate to="/login" />} 
        />
        
        {/* ROOT: Redirect na osnovu stanja */}
        <Route 
          path="/" 
          element={<Navigate to={user ? "/dashboard" : "/login"} />} 
        />

        {/* Catch-all: Za bilo koji nepostojeći URL */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;