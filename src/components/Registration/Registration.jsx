import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../Button/Button';
import './Registration.css';

const Registration = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    fullName: '',
    password: '',
    confirmPassword: ''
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
    
    if (!formData.email && !formData.phone) {
      setError('Укажите email или номер телефона');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (formData.password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5192/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email || null,
          phoneNumber: formData.phone || null,
          password: formData.password,
          fullName: formData.fullName || 'Пользователь'
        })
      });

      const data = await response.json();

      if (response.ok) {
        onRegister({
          id: data.id,
          email: data.email,
          phoneNumber: data.phoneNumber,
          fullName: data.fullName,
          role: data.role || 'client'
        }, data.token);
        
        navigate('/personal-account');
      } else {
        setError(data.message || 'Ошибка регистрации');
      }
    } catch (err) {
      console.error('Ошибка при регистрации:', err);
      setError(`Ошибка подключения: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-container">
      <div className="registration-card">
        <div className="registration-header">
          <h2 className="registration-title">РЕГИСТРАЦИЯ</h2>
          <p className="registration-subtitle">Создайте аккаунт в Dance Wave</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="registration-form">
          <div className="form-group">
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="ФИО *"
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email *"
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Номер телефона"
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Пароль *"
              required
              minLength="6"
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Повторите пароль *"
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
                ЗАРЕГИСТРИРОВАТЬСЯ
            </Button>
          </div>

          <div className="form-note">
            <p>* Укажите email ИЛИ номер телефона (хотя бы что-то одно)</p>
          </div>
        </form>
        
        <div className="registration-footer">
          <p className="footer-text">
            Уже есть аккаунт? <Link to="/login" className="footer-link">Войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Registration;