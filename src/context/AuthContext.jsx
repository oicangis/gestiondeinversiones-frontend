import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // Al montar, recuperar sesión guardada
  useEffect(() => {
    const savedUser  = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    const { accessToken, user: userData } = response.data;

    localStorage.setItem('token', accessToken);
    localStorage.setItem('user',  JSON.stringify(userData));
    setUser(userData);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Helpers para verificar roles en una entidad
  const hasRole = (entityId, roleName) => {
    if (!user?.entityMembers) return false;
    return user.entityMembers.some(
      (em) => em.entityId === entityId && em.roles.includes(roleName)
    );
  };

  const isApprover = () => {
    if (!user?.entityMembers) return false;
    const approverRoles = ['DIRECTOR_ECONOMICO', 'JEFE_DE_ENTIDAD', 'ESPECIALISTA_INVERSIONES'];
    return user.entityMembers.some((em) =>
      em.roles.some((r) => approverRoles.includes(r))
    );
  };

  const isSolicitante = () => {
    if (!user?.entityMembers) return false;
    return user.entityMembers.some((em) => em.roles.includes('SOLICITANTE'));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole, isApprover, isSolicitante }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
