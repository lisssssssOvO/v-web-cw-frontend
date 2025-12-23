import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Main.css';
import heroImage from '../../assets/home.png';
import Button from '../../components/Button/Button.jsx';
import Card from '../../components/Card/Card.jsx';

const Main = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    branches: 0,
    teachers: 0,
    directions: [],
    directionsCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHomeStats();
  }, []);

  const fetchHomeStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch('http://localhost:5192/api/stats/home', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }

      const data = await response.json();
      console.log('Получены данные статистики:', data);
      
      setStats({
        branches: data.branches || 0,
        teachers: data.teachers || 0,
        directions: data.directions || [],
        directionsCount: data.directionsCount || 0
      });
    } catch (err) {
      console.error('Ошибка при получении статистики:', err);
      setError('Не удалось загрузить данные. Пожалуйста, попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = () => {
    navigate('/schedule');
  };

  if (loading) {
    return (
      <div className="main-page loading">
        <div className="loader">Загрузка...</div>
      </div>
    );
  }

  return (
    <main className="main-page">
      <section 
        className="hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="hero-overlay">
          <div className="hero-content">
            <p className="slogan">ПОЙМАЙ ТАНЦЕВАЛЬНУЮ ВОЛНУ ВМЕСТЕ С НАМИ!</p>
            <Button 
              onClick={handleSignUp}
              variant="primary"
              size="large"
            >
              ЗАПИСАТЬСЯ НА ЗАНЯТИЕ
            </Button>
          </div>
        </div>
      </section>

      <section className="stats">
        <Card variant="stat" className="stat-card">
          <h3>{stats.branches}</h3>
          <p>Филиала</p>
        </Card>
        <Card variant="stat" className="stat-card">
          <h3>{stats.teachers}</h3>
          <p>Педагогов</p>
        </Card>
        <Card variant="stat" className="stat-card">
          <h3>{stats.directionsCount}</h3>
          <p>Направлений</p>
        </Card>
      </section>

      <section className="directions">
        <h2>Наши направления</h2>
        {error && (
          <div className="error-message" style={{textAlign: 'center', marginBottom: '20px'}}>
            {error}
          </div>
        )}
        <div className="directions-grid">
          {stats.directions.map((direction) => (
            <Card key={direction.id} variant="direction">
              <h3>{direction.name}</h3>
              <p>{direction.description || 'Описание отсутствует'}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Main;