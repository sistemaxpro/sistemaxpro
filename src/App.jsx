import React from 'react';
import Routes from './Routes';
import { AuthProvider } from './hooks/useAuth';
import './styles/tailwind.css';

function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  );
}

export default App;
