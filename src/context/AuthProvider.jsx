
import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';

const API_URL = 'http://localhost:8080';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('caelestis_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('caelestis_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('caelestis_user');
    }
  }, [user]);

  const updateProfile = async (profileData) => {
    try {
      const response = await fetch(`${API_URL}/api/usuarios/perfil`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          nome: profileData.name,
          nomeUsuario: profileData.username,
          generoFavorito: profileData.favoriteGenre,
          biografia: profileData.bio,
          corPerfil: profileData.accentColor
        })
      });

      if (!response.ok) {
        return { success: false };
      }

      const data = await response.json();

      setUser(current => ({
        ...current,
        ...profileData,
        name: data.nome,
        username: data.nomeUsuario,
        favoriteGenre: data.generoFavorito || '',
        bio: data.biografia || '',
        accentColor: data.corPerfil || '#D9AA55'
      }));

      return { success: true };

    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      return { success: false };
    }
  };

  const register = async (userData) => {
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/cadastro`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nome: userData.nome,
            nomeUsuario: userData.nomeUsuario,
            dataNascimento: userData.dataNascimento || null,
            email: userData.email.trim().toLowerCase(),
            telefone: userData.telefone,
            senha: userData.senha,
            tipoConta: userData.tipoConta,
            nomeEditora: userData.nomeEditora || null,
            cnpj: userData.cnpj || null
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.mensagem || 'Não foi possível realizar o cadastro.'
        };
      }

      return {
        success: true,
        message: data.mensagem || 'Cadastro realizado com sucesso!'
      };

    } catch {
      return {
        success: false,
        message: 'Não foi possível conectar ao servidor.'
      };
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            senha: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.mensagem || 'E-mail ou senha incorretos.'
        };
      }

      const roles = {
        1: 'ADMIN',
        2: 'USER',
        3: 'PUBLISHER'
      };

      const userProfile = {
        id: data.idUsuario,
        email: data.email,
        name: data.nome || '',
        username: data.nomeUsuario || '',
        name: data.nome,
        role: data.perfil || roles[data.idPerfil] || 'USER',
        token: data.token,
        imagem: data.imagem || null,
        avatarUrl: data.imagem
          ? data.imagem.startsWith('http')
            ? data.imagem
            : `${API_URL}${data.imagem}`
          : '',
        favoriteGenre: data.generoFavorito || '',
        bio: data.biografia || '',
        accentColor: data.corPerfil || '#D9AA55'
      };

      setUser(userProfile);

      return {
        success: true,
        message: data.mensagem,
        user: userProfile
      };

    } catch {
      return {
        success: false,
        message: 'Não foi possível conectar ao servidor.'
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        register,
        login,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
