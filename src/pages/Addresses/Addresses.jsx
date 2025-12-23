import { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaPhone, FaClock } from 'react-icons/fa';
import './Addresses.css';

const Addresses = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch('http://localhost:5192/api/studios');
      
      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      const formattedAddresses = data.map((studio, index) => ({
        id: studio.id || index + 1,
        name: studio.name || `Студия ${index + 1}`,
        address: studio.address || 'Адрес не указан',
        phoneNumber: studio.phoneNumber || '+7 (xxx) xxx-xx-xx',
        workingHours: studio.workingHours || 'Пн-ВС: 9:00-20:00',
        description: studio.description || 'Современная танцевальная студия'
      }));
      
      setAddresses(formattedAddresses);
      
    } catch (err) {
      console.error('Ошибка загрузки адресов:', err);
      setError('Не удалось загрузить адреса студий');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="addresses-page loading">
        <div className="loader"></div>
        <p>Загрузка адресов студий...</p>
      </div>
    );
  }

  return (
    <div className="addresses-page">
      <div className="addresses-header">
        <h1 className="page-title">АДРЕСА СТУДИЙ</h1>
        <p className="page-subtitle">
          Наши студии расположены в удобных районах города
        </p>
        
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}
      </div>

      {addresses.length === 0 ? (
        <div className="no-data">
          <FaMapMarkerAlt className="no-data-icon" />
          <h3>Нет данных о студиях</h3>
          <p>Информация о студиях временно недоступна</p>
          <button 
            className="refresh-btn"
            onClick={fetchAddresses}
          >
            Попробовать снова
          </button>
        </div>
      ) : (
        <div className="studios-grid">
          {addresses.map((studio) => (
            <div key={studio.id} className="studio-card">
              <div className="studio-card-header">
                <FaMapMarkerAlt className="studio-icon" />
                <h3 className="studio-name">{studio.name}</h3>
              </div>
              
              <div className="studio-card-content">
                <div className="studio-address">
                  <p className="address-text">{studio.address}</p>
                </div>
                
                <div className="studio-contacts">
                  <div className="contact-info">
                    <FaPhone className="contact-icon" />
                    <span>{studio.phoneNumber}</span>
                  </div>
                  <div className="contact-info">
                    <FaClock className="contact-icon" />
                    <span>{studio.workingHours}</span>
                  </div>
                </div>
                
                <p className="studio-description">
                  {studio.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Addresses;