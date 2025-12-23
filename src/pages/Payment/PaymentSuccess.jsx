import { Link, useLocation } from 'react-router-dom';
import './PaymentSuccess.css';
import { 
  FaUser, 
  FaHome
} from 'react-icons/fa';

const PaymentSuccess = () => {
  const location = useLocation();
  const { 
    subscriptionName = 'Абонемент', 
    price = 0, 
    purchaseDate = new Date().toLocaleDateString('ru-RU'), 
    expiryDate = 'Не указано',
    paymentId = '—',
    userSubscriptionId = '—',
    isDemo = false
  } = location.state || {};

  return (
    <div className="payment-success-page">
      <div className="success-container">
        <div className="success-icon">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="40" cy="40" r="38" fill="url(#gradient)" stroke="url(#borderGradient)" strokeWidth="4"/>
            <path d="M30 40L38 48L54 32" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4CAF50"/>
                <stop offset="100%" stopColor="#8BC34A"/>
              </linearGradient>
              <linearGradient id="borderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#9d4edd"/>
                <stop offset="100%" stopColor="#c77dff"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        
        <h1>ОПЛАТА ПРОШЛА УСПЕШНО!</h1>
        
        <div className="receipt">
          <h2>Детали покупки</h2>
          <div className="receipt-details">
            <div className="receipt-item">
              <span>Абонемент:</span>
              <strong>{subscriptionName}</strong>
            </div>
            <div className="receipt-item">
              <span>Сумма:</span>
              <strong>{price.toLocaleString()} ₽</strong>
            </div>
            <div className="receipt-item">
              <span>Дата покупки:</span>
              <span>{purchaseDate}</span>
            </div>
            {expiryDate !== 'Не указано' && (
              <div className="receipt-item">
                <span>Действителен до:</span>
                <span>{expiryDate}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="success-actions">
          <Link to="/personal-account" className="btn-primary">
            <FaUser className="detail-icon" />
            В ЛИЧНЫЙ КАБИНЕТ
          </Link>
          <Link to="/" className="btn-secondary">
            <FaHome className="detail-icon" />
            НА ГЛАВНУЮ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;