import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SubscriptionCard from '../../components/SubscriptionCard/SubscriptionCard';
import './Subscription.css';

const Subscription = ({ isAuthenticated }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Запрос к API: http://localhost:5192/api/subscriptions');
      
      const response = await fetch('http://localhost:5192/api/subscriptions');
      
      console.log('Статус ответа:', response.status);
      
      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Получены данные с сервера:', data);
      
      const formattedSubscriptions = data.map(sub => {
        let type = 'разовый';
        if (sub.subscriptionTypeId === 2) type = 'месячный';
        if (sub.subscriptionTypeId === 3) type = 'премиум';
        if (sub.subscriptionTypeId === 4) type = 'годовой';
        
        if (sub.subscriptionTypeName) {
          type = sub.subscriptionTypeName.toLowerCase();
        }
        
        let lessonsText = `${sub.lessonsCount || 0} занятий`;
        if (sub.lessonsCount === 999 || sub.lessonsCount === null) {
          lessonsText = 'Безлимит';
        }
        
        let description = sub.description || 'Стандартный абонемент';
        if (!description && sub.name) {
          description = `Абонемент "${sub.name}"`;
        }
        
        return {
          id: sub.id,
          name: sub.name,
          type: type,
          price: sub.price || 0,
          validityPeriod: sub.validityPeriod || 30,
          lessonsCount: sub.lessonsCount || 0,
          lessonsText: lessonsText,
          description: description,
          subscriptionTypeId: sub.subscriptionTypeId,
          subscriptionTypeName: sub.subscriptionTypeName
        };
      });
      
      console.log('Форматированные данные:', formattedSubscriptions);
      setSubscriptions(formattedSubscriptions);
      
    } catch (err) {
      console.error('Ошибка загрузки абонементов:', err);
      setError('Не удалось загрузить абонементы с сервера. Показаны демо-данные.');
      
      setSubscriptions([
        {
          id: 1,
          name: 'Начальный',
          type: 'разовый',
          price: 500,
          validityPeriod: 30,
          lessonsCount: 4,
          lessonsText: '4 занятия',
          description: 'Идеально для новичков',
          subscriptionTypeId: 1,
          subscriptionTypeName: 'Разовый'
        },
        {
          id: 2,
          name: 'Стандарт',
          type: 'месячный',
          price: 1500,
          validityPeriod: 30,
          lessonsCount: 12,
          lessonsText: '12 занятий',
          description: 'Популярный выбор',
          subscriptionTypeId: 2,
          subscriptionTypeName: 'Месячный'
        },
        {
          id: 3,
          name: 'Премиум',
          type: 'премиум',
          price: 2500,
          validityPeriod: 30,
          lessonsCount: 20,
          lessonsText: '20 занятий',
          description: 'Максимум возможностей',
          subscriptionTypeId: 3,
          subscriptionTypeName: 'Премиум'
        },
        {
          id: 4,
          name: 'Безлимит',
          type: 'премиум',
          price: 3500,
          validityPeriod: 30,
          lessonsCount: 999,
          lessonsText: 'Безлимит',
          description: 'Неограниченные занятия',
          subscriptionTypeId: 3,
          subscriptionTypeName: 'Безлимитный'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = (subscriptionId) => {
    if (!isAuthenticated) {
      navigate('/login', { 
        state: { 
          from: `/subscription`,
          message: 'Для покупки абонемента необходимо войти в систему'
        } 
      });
      return;
    }
    
    console.log('Покупка абонемента ID:', subscriptionId);
    
    const userRole = localStorage.getItem('role');
    if (userRole && userRole !== '1') {
      alert('Покупка абонементов доступна только для клиентов');
      return;
    }
    
    navigate(`/payment/${subscriptionId}`);
  };

  const handleQuickBuy = async (subscriptionId) => {
    if (!isAuthenticated) {
      navigate('/login', { 
        state: { 
          from: `/subscription`,
          message: 'Для покупки абонемента необходимо войти в систему'
        } 
      });
      return;
    }

    const userRole = localStorage.getItem('role');
    if (userRole && userRole !== '1') {
      alert('Покупка абонементов доступна только для клиентов');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5192/api/subscriptions/buy/${subscriptionId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setSuccessMessage(`Абонемент успешно приобретен!`);
        
        setTimeout(() => {
          navigate('/personal-account');
        }, 2000);
      } else {
        const error = await response.json();
        setError(`Ошибка покупки: ${error.message}`);
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="subscription-page">
        <div className="loading-container">
          <div className="loader"></div>
          <p>Загрузка абонементов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="subscription-page">
      <div className="subscription-container">
        <div className="subscription-header">
          <h1 className="page-title">АБОНЕМЕНТЫ</h1>
          <p className="page-subtitle">
            Выберите подходящий абонемент для занятий
          </p>
        </div>

        {error && (
          <div className="error-message">
             {error}
            <button onClick={() => setError('')} className="close-error">×</button>
          </div>
        )}

        {successMessage && (
          <div className="success-message">
             {successMessage}
            <button onClick={() => setSuccessMessage('')} className="close-success">×</button>
          </div>
        )}

        <div className="subscriptions-grid">
          {subscriptions.map((subscription, index) => (
            <div key={subscription.id} className="subscription-card-wrapper">
              <SubscriptionCard
                subscription={subscription}
                onBuy={() => handleBuy(subscription.id)}
                onQuickBuy={() => handleQuickBuy(subscription.id)}
                isAuthenticated={isAuthenticated}
                highlighted={index === 1} 
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Subscription;