import { useState } from 'react';
import { loginUser, registerUser } from './services/authService';

function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = isLogin
        ? await loginUser({
            email: formData.email,
            password: formData.password,
          })
        : await registerUser(formData);

      localStorage.setItem('fintrack_token', response.token);

      localStorage.setItem(
        'fintrack_user',
        JSON.stringify(response.user)
      );

      onAuthSuccess(response.user, response.token);

    } catch (error) {
      setError(
        error.response?.data?.message || 'Something went wrong!'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h1 style={{ textAlign: 'center', color: '#4f46e5' }}>
          ₹ FinTrack
        </h1>

        <h2 style={{ textAlign: 'center' }}>
          {isLogin ? 'Welcome Back!' : 'Create Account'}
        </h2>

        <p style={{ textAlign: 'center', color: '#64748b' }}>
          {isLogin
            ? 'Login to manage your finances'
            : 'Register to start tracking your money'}
        </p>

        {!isLogin && (
          <input
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        )}

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          minLength="6"
          required
          style={inputStyle}
        />

        {error && (
          <p style={{ color: 'red', fontSize: '14px' }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={buttonStyle}
        >
          {loading
            ? 'Please wait...'
            : isLogin
              ? 'Login'
              : 'Register'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          {isLogin
            ? "Don't have an account?"
            : 'Already have an account?'}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            style={switchButtonStyle}
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </form>
    </div>
  );
}

const containerStyle = {
  minHeight: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  background: '#f1f5f9',
  padding: '20px',
};

const formStyle = {
  width: '100%',
  maxWidth: '400px',
  background: '#fff',
  padding: '35px',
  borderRadius: '15px',
  boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
};

const inputStyle = {
  width: '100%',
  padding: '13px',
  marginTop: '15px',
  border: '1px solid #cbd5e1',
  borderRadius: '8px',
  boxSizing: 'border-box',
};

const buttonStyle = {
  width: '100%',
  padding: '13px',
  marginTop: '20px',
  background: '#4f46e5',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 'bold',
};

const switchButtonStyle = {
  border: 'none',
  background: 'none',
  color: '#4f46e5',
  cursor: 'pointer',
  fontWeight: 'bold',
  marginLeft: '5px',
};

export default Auth;