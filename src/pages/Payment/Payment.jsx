import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './Payment.css';

const PaymentPage = ({ isAuthenticated }) => {
  const { subscriptionId } = useParams();
  const navigate = useNavigate();
  
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '1111 1111 1111 1111',
    expiryDate: '12/30',
    cvv: '123',
    cardHolder: 'IVANOV IVAN IVANOVICH'
  });

  useEffect(() => {
    fetchSubscription();
  }, [subscriptionId]); 

  const fetchSubscription = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        navigate('/login', { state: { from: `/payment/${subscriptionId}` } });
        return;
      }
      
      const response = await fetch(`http://localhost:5192/api/subscriptions/${subscriptionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSubscription(data);
      } else {
        const errorText = await response.text();
        console.error('Абонемент не найден:', errorText);
        navigate('/subscription');
      }
    } catch (err) {
      console.error('Ошибка загрузки абонемента:', err);
      const mockSubscriptions = {
        '1': { id: 1, name: 'Начальный', price: 500, subscriptionTypeName: 'Разовый', validityPeriod: 30, lessonsCount: 4, description: 'Идеально для новичков' },
        '2': { id: 2, name: 'Стандарт', price: 1500, subscriptionTypeName: 'Месячный', validityPeriod: 30, lessonsCount: 12, description: 'Популярный выбор' },
        '3': { id: 3, name: 'Премиум', price: 2500, subscriptionTypeName: 'Премиум', validityPeriod: 30, lessonsCount: 20, description: 'Максимум возможностей' },
        '4': { id: 4, name: 'Безлимит', price: 3500, subscriptionTypeName: 'Безлимитный', validityPeriod: 30, lessonsCount: 999, description: 'Неограниченные занятия' }
      };
      
      const mockSub = mockSubscriptions[subscriptionId] || mockSubscriptions['1'];
      setSubscription(mockSub);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      setPaymentData(prev => ({ ...prev, [name]: formatted }));
      return;
    }
    
    if (name === 'expiryDate') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').substring(0, 5);
      setPaymentData(prev => ({ ...prev, [name]: formatted }));
      return;
    }
    
    setPaymentData(prev => ({ ...prev, [name]: value }));
  };

  const handlePayment = async () => {
    if (!validatePaymentData()) return;

    setPaymentLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        alert('Токен не найден. Пожалуйста, войдите снова.');
        navigate('/login');
        return;
      }

      console.log('=== НАЧАЛО ПРОЦЕССА ПОКУПКИ ===');
      console.log('Абонемент ID:', subscriptionId);
      console.log('Токен:', token.substring(0, 30) + '...');
      
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('Payload токена:', payload);
        console.log('Роль пользователя:', payload.roleId || payload.role || payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']);
      } catch (e) {
        console.error('Ошибка декодирования токена:', e);
      }

      console.log(`Отправка запроса: POST http://localhost:5192/api/subscriptions/buy/${subscriptionId}`);

      const response = await fetch(`http://localhost:5192/api/subscriptions/buy/${subscriptionId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Статус ответа:', response.status);
      console.log('Статус текст:', response.statusText);
      
      console.log('Заголовки ответа:');
      response.headers.forEach((value, key) => {
        console.log(`  ${key}: ${value}`);
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Успешный ответ:', result);
        
        const expiryDate = result.expiryDate || 
                          result.endDate || 
                          new Date(Date.now() + (subscription?.validityPeriod || 30) * 24 * 60 * 60 * 1000);
        
        const successState = {
          subscriptionName: subscription?.name || 'Абонемент',
          price: subscription?.price || 0,
          purchaseDate: new Date().toLocaleDateString('ru-RU'),
          expiryDate: new Date(expiryDate).toLocaleDateString('ru-RU'),
          paymentId: result.paymentId || result.id || `PAY-${Date.now()}`,
          userSubscriptionId: result.userSubscriptionId || result.subscriptionId || `SUB-${Date.now()}`
        };
        
        console.log('Данные для успешной страницы:', successState);
        
        navigate('/payment-success', { state: successState });
        
      } else {
        let errorText = '';
        try {
          errorText = await response.text();
          console.error('Текст ошибки:', errorText);
          
          try {
            const errorJson = JSON.parse(errorText);
            console.error('JSON ошибки:', errorJson);
            alert(`Ошибка оплаты: ${errorJson.message || errorJson.error || 'Неизвестная ошибка'}`);
          } catch (jsonError) {
            console.error('Не удалось распарсить ошибку как JSON:', jsonError);
            alert(`Ошибка оплаты: ${errorText || 'Неизвестная ошибка сервера'}`);
          }
        } catch (textError) {
          console.error('Ошибка чтения текста ответа:', textError);
          alert('Ошибка оплаты: Не удалось получить информацию об ошибке');
        }
      }
    } catch (err) {
      console.error('Неожиданная ошибка при оплате:', err);
      console.error('Stack trace:', err.stack);
      
      const shouldUseDemo = window.confirm('API недоступно. Использовать демо-режим для тестирования?');
      
      if (shouldUseDemo) {
        const expiryDate = new Date(Date.now() + (subscription?.validityPeriod || 30) * 24 * 60 * 60 * 1000)
          .toLocaleDateString('ru-RU');
        
        navigate('/payment-success', {
          state: {
            subscriptionName: subscription?.name || 'Абонемент',
            price: subscription?.price || 0,
            purchaseDate: new Date().toLocaleDateString('ru-RU'),
            expiryDate: expiryDate,
            paymentId: `DEMO-PAY-${Date.now()}`,
            userSubscriptionId: `DEMO-SUB-${Date.now()}`,
            isDemo: true
          }
        });
      }
    } finally {
      setPaymentLoading(false);
    }
  };

  const validatePaymentData = () => {
    if (!paymentData.cardNumber || paymentData.cardNumber.replace(/\s/g, '').length !== 16) {
      alert('Введите корректный номер карты (16 цифр)');
      return false;
    }
    
    if (!paymentData.expiryDate || !/^\d{2}\/\d{2}$/.test(paymentData.expiryDate)) {
      alert('Введите корректную дату истечения (ММ/ГГ)');
      return false;
    }
    
    if (!paymentData.cvv || paymentData.cvv.length !== 3) {
      alert('Введите корректный CVV (3 цифры)');
      return false;
    }
    
    if (!paymentData.cardHolder) {
      alert('Введите имя владельца карты');
      return false;
    }
    
    return true;
  };

  if (loading) {
    return (
      <div className="payment-page">
        <div className="loading-container">
          <div className="loader"></div>
          <p>Загрузка данных абонемента...</p>
        </div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="payment-page">
        <div className="error-container">
          <h2>Абонемент не найден</h2>
          <button onClick={() => navigate('/subscription')} className="btn-primary">
            Вернуться к абонементам
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-container">
        <div className="payment-header">
          <h1>ОПЛАТА АБОНЕМЕНТА</h1>
          <button onClick={() => navigate('/subscription')} className="back-button">
            ← Назад
          </button>
        </div>

        <div className="payment-content">
          <div className="order-summary">
            <h2>Детали заказа</h2>
            <div className="order-details">
              <div className="order-item">
                <span>Абонемент:</span>
                <strong>{subscription.name}</strong>
              </div>
              <div className="order-item">
                <span>Тип:</span>
                <span>{subscription.subscriptionTypeName || subscription.type || 'Стандартный'}</span>
              </div>
              <div className="order-item">
                <span>Срок действия:</span>
                <span>{subscription.validityPeriod || 30} дней</span>
              </div>
              <div className="order-item">
                <span>Количество занятий:</span>
                <span>{subscription.lessonsCount === 999 ? 'Безлимит' : subscription.lessonsCount || 'Безлимит'}</span>
              </div>
              <div className="order-total">
                <span>Итого к оплате:</span>
                <strong className="total-price">{subscription.price.toLocaleString()} ₽</strong>
              </div>
            </div>
          </div>

          <div className="payment-form">
            <h2>Данные для оплаты</h2>
            
            <div className="form-group">
              <label>Номер карты</label>
              <input
                type="text"
                name="cardNumber"
                value={paymentData.cardNumber}
                onChange={handleInputChange}
                placeholder="1234 5678 9012 3456"
                maxLength="19"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Срок действия</label>
                <input
                  type="text"
                  name="expiryDate"
                  value={paymentData.expiryDate}
                  onChange={handleInputChange}
                  placeholder="ММ/ГГ"
                  maxLength="5"
                />
                <small className="hint-text">Формат: ММ/ГГ</small>
              </div>
              
              <div className="form-group">
                <label>CVV</label>
                <input
                  type="password"
                  name="cvv"
                  value={paymentData.cvv}
                  onChange={handleInputChange}
                  placeholder="123"
                  maxLength="3"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Имя владельца карты</label>
              <input
                type="text"
                name="cardHolder"
                value={paymentData.cardHolder}
                onChange={handleInputChange}
                placeholder="IVAN IVANOV"
              />
            </div>

            <button 
              onClick={handlePayment} 
              className="pay-button"
              disabled={paymentLoading}
            >
              {paymentLoading ? (
                <>
                  <span className="spinner"></span>
                  Обработка платежа...
                </>
              ) : (
                `ОПЛАТИТЬ ${subscription.price.toLocaleString()} ₽`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;