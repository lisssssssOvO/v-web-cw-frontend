import React from 'react';
import Button from '../Button/Button';
import './SubscriptionCard.css';

const SubscriptionCard = ({ 
  subscription, 
  onBuy, 
  isAuthenticated,
  highlighted = false 
}) => {
  const {
    id,
    name,
    type,
    price,
    validityPeriod = 30,
    lessonsCount = 0,
  } = subscription;

  const handleBuyClick = () => {
    if (onBuy) {
      onBuy(id);
    }
  };

  const getDurationText = () => {
    if (validityPeriod === 30) return 'в месяц';
    if (validityPeriod === 90) return 'в квартал';
    if (validityPeriod === 365) return 'в год';
    return `на ${validityPeriod} дней`;
  };

  const formattedPrice = typeof price === 'number' ? price : parseInt(price) || 0;

  return (
    <div className={`subscription-card ${highlighted ? 'highlighted' : ''}`}>  
      <div className="card-type-corner">
        <span className="type-label">{type}</span>
      </div>
      
      <div className="card-header">
        <h3 className="card-title">{name}</h3>
      </div>

      <div className="card-price">
        <span className="price-amount">{formattedPrice.toLocaleString()} ₽</span>
        <span className="price-period">{getDurationText()}</span>
      </div>

      <div className="card-actions">
        <Button 
              onClick={handleBuyClick}
              variant="primary"
              size="large"
            >
              КУПИТЬ
            </Button>
      </div>
    </div>
  );
};

export default SubscriptionCard;