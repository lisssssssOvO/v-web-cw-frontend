import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../Button/Button';
import './Login.css';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5192/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          login: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        onLogin({
          id: data.id,
          email: data.email,
          phoneNumber: data.phoneNumber,
          fullName: data.fullName,
          role: data.role
        }, data.token);
        navigate('/personal-account');
      } else {
        setError(data.message || 'Ошибка авторизации');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2 className="login-title">ВОЙТИ В АККАУНТ</h2>
          <p className="login-subtitle">Войдите в свой аккаунт Dance Wave</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email или номер телефона"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Пароль"
              required
              className="form-input"
            />
          </div>
          
          <div className="button-container">
            <Button 
                type="submit"
                variant="primary"
                size="small"
            >
                ВОЙТИ
            </Button>
          </div>
        </form>
        
        <div className="login-footer">
          <p className="footer-text">
            Нет аккаунта? <Link to="/registration" className="footer-link">Зарегистрироваться</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;