import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaUser, 
  FaCalendarAlt, 
  FaCreditCard, 
  FaHistory,
  FaUsers,
  FaChartBar,
  FaCog,
  FaClipboardList,
  FaBell,
  FaQrcode,
  FaStar,
  FaTicketAlt,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaUserPlus,
  FaUserMinus,
  FaEdit,
  FaTrash,
  FaEye,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt
} from 'react-icons/fa';
import './PersonalAccount.css';

const PersonalAccount = () => {
  const [accountData, setAccountData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        setLoading(true);
        
        const profileResponse = await fetch('http://localhost:5192/api/auth/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!profileResponse.ok) {
          throw new Error('Ошибка получения профиля');
        }

        const profile = await profileResponse.json();

        let dashboardData = null;
        let subscriptionsData = [];
        let statisticsData = null;
        let upcomingClasses = [];

        try {
          if (profile.roleId === 1 || profile.roleId === 4) {
            const subscriptionsResponse = await fetch('http://localhost:5192/api/subscriptions/my', {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (subscriptionsResponse.ok) {
              subscriptionsData = await subscriptionsResponse.json();
            }

            const registrationsResponse = await fetch('http://localhost:5192/api/registrations/my', {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (registrationsResponse.ok) {
              const registrations = await registrationsResponse.json();
              upcomingClasses = registrations
                .filter(r => r.statusId === 1) 
                .slice(0, 5); 
            }
          }

          if (profile.roleId === 2) {
            const groupsResponse = await fetch('http://localhost:5192/api/groups/my', {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (groupsResponse.ok) {
              dashboardData = await groupsResponse.json();
            }
          }

          if (profile.roleId === 3) {
            const statsResponse = await fetch('http://localhost:5192/api/stats/home', {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (statsResponse.ok) {
              statisticsData = await statsResponse.json();
            }
          }

        } catch (err) {
          console.log('Дополнительные данные недоступны:', err);
        }

        setAccountData({
          profile: profile,
          dashboard: dashboardData,
          subscriptions: subscriptionsData,
          statistics: statisticsData,
          upcomingClasses: upcomingClasses
        });

      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

 const ClientDashboard = () => {
    const getSubscriptionsArray = () => {
      if (!accountData?.subscriptions) return [];
      
      if (Array.isArray(accountData.subscriptions)) {
        return accountData.subscriptions;
      }
      
      if (accountData.subscriptions.subscriptions && Array.isArray(accountData.subscriptions.subscriptions)) {
        return accountData.subscriptions.subscriptions;
      }
      
      if (accountData.subscriptions.active && Array.isArray(accountData.subscriptions.active)) {
        return accountData.subscriptions.active;
      }
      
      if (accountData.subscriptions.all && Array.isArray(accountData.subscriptions.all)) {
        return accountData.subscriptions.all;
      }
      
      return [];
    };

    const subscriptionsArray = getSubscriptionsArray();

    return (
      <div className="client-dashboard">
        <div className="dashboard-header">
          <h1>ЛИЧНЫЙ КАБИНЕТ</h1>
          <div className="user-welcome">
            <h2>Добро пожаловать, {accountData.profile.fullName}!</h2>
          </div>
        </div>

        <div className="tabs-container">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <FaUser /> Профиль
            </button>
            <button 
              className={`tab ${activeTab === 'subscriptions' ? 'active' : ''}`}
              onClick={() => setActiveTab('subscriptions')}
            >
              <FaTicketAlt /> Абонементы
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'profile' && (
              <div className="profile-section">
                <div className="profile-card">
                  <div className="profile-header">
                    <div className="avatar">
                      <FaUser />
                    </div>
                    <div className="profile-info">
                      <h3>{accountData.profile.fullName}</h3>
                      <p>Клиент</p>
                    </div>
                  </div>
                  
                  <div className="profile-details">
                    <div className="detail-item">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{accountData.profile.email}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Телефон:</span>
                      <span className="detail-value">
                        {accountData.profile.phoneNumber || 'Не указан'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Дата регистрации:</span>
                      <span className="detail-value">
                        {new Date(accountData.profile.createdAt).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'subscriptions' && (
              <div className="subscriptions-section">
                <h3>Ваши абонементы</h3>
                
                {subscriptionsArray.length > 0 ? (
                  <div className="subscriptions-grid">
                    {subscriptionsArray.map((sub, index) => (
                      <div key={index} className={`subscription-card ${sub.isActive ? 'active' : 'inactive'}`}>
                        <div className="subscription-header">
                          <h4>{sub.subscriptionName || sub.name || `Абонемент #${index + 1}`}</h4>
                          <span className={`status-badge ${sub.isActive ? 'active' : 'inactive'}`}>
                            {sub.isActive ? 'Активен' : 'Неактивен'}
                          </span>
                        </div>
                        
                        <div className="subscription-details">
                          {sub.startDate && (
                            <div className="detail">
                              <FaCalendarAlt />
                              <span>Начало: {new Date(sub.startDate).toLocaleDateString('ru-RU')}</span>
                            </div>
                          )}
                          {sub.endDate && (
                            <div className="detail">
                              <FaClock />
                              <span>Действует до: {new Date(sub.endDate).toLocaleDateString('ru-RU')}</span>
                            </div>
                          )}
                          {(sub.remainingLessons !== undefined || sub.lessonsCount !== undefined) && (
                            <div className="detail">
                              <FaTicketAlt />
                              <span>Осталось занятий: {sub.remainingLessons || sub.lessonsCount || 0}</span>
                            </div>
                          )}
                          {sub.daysLeft !== undefined && (
                            <div className="detail">
                              <FaClock />
                              <span>Осталось дней: {sub.daysLeft}</span>
                            </div>
                          )}
                          {sub.price && (
                            <div className="detail">
                              <FaCreditCard />
                              <span>Стоимость: {sub.price} ₽</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="subscription-actions">
                          {sub.isActive && (
                            <button 
                              className="buy-more-btn"
                              onClick={() => navigate('/subscription')}
                            >
                              Купить еще
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-data-message">
                    <FaExclamationTriangle />
                    <p>У вас пока нет абонементов</p>
                    <button 
                      className="primary-btn"
                      onClick={() => navigate('/subscription')}
                    >
                      Купить абонемент
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const TrainerDashboard = () => {
    const [trainerGroups, setTrainerGroups] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(false);
    const [expandedGroupId, setExpandedGroupId] = useState(null);

    useEffect(() => {
      if (activeTab === 'groups' && accountData?.profile?.roleId === 2) {
        fetchTrainerGroups();
      }
    }, [activeTab, accountData]);

    const fetchTrainerGroups = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        setLoadingGroups(true);
        const response = await fetch('http://localhost:5192/api/groups/my', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const groups = await response.json();
          console.log('Trainer groups loaded:', groups);
          
          const processedGroups = groups.map(group => ({
            ...group,
            students: group.students ? group.students.map(student => ({
              ...student,
              roleDisplayName: getStudentRoleName(student.roleId)
            })) : []
          }));
          
          setTrainerGroups(processedGroups);
        } else {
          console.error('Failed to load trainer groups:', response.status);
        }
      } catch (error) {
        console.error('Ошибка загрузки групп:', error);
      } finally {
        setLoadingGroups(false);
      }
    };

    const getStudentRoleName = (roleId) => {
      switch(roleId) {
        case 1: return 'Клиент';
        case 4: return 'VIP клиент';
        default: return 'Ученик';
      }
    };

    const getStudentRoleColor = (roleId) => {
      switch(roleId) {
        case 1: return '#00ff88'; 
        case 4: return '#ffaa00'; 
        default: return '#8c00ff'; 
      }
    };

    const toggleGroupExpand = (groupId) => {
      setExpandedGroupId(expandedGroupId === groupId ? null : groupId);
    };

    return (
      <div className="trainer-dashboard">
        <div className="dashboard-header">
          <h1>КАБИНЕТ ТРЕНЕРА</h1>
          <div className="user-welcome">
            <h2>{accountData.profile.fullName}</h2>
          </div>
        </div>

        <div className="tabs-container">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <FaUser /> Профиль
            </button>
            <button 
              className={`tab ${activeTab === 'groups' ? 'active' : ''}`}
              onClick={() => setActiveTab('groups')}
            >
              <FaUsers /> Мои группы
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'profile' && (
              <div className="profile-section">
                <div className="profile-card">
                  <div className="profile-header">
                    <div className="avatar">
                      <FaUser />
                    </div>
                    <div className="profile-info">
                      <h3>{accountData.profile.fullName}</h3>
                      <p>Тренер</p>
                    </div>
                  </div>
                  
                  <div className="profile-details">
                    <div className="detail-item">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{accountData.profile.email}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Телефон:</span>
                      <span className="detail-value">
                        {accountData.profile.phoneNumber || 'Не указан'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Дата регистрации:</span>
                      <span className="detail-value">
                        {new Date(accountData.profile.createdAt).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Опыт:</span>
                      <span className="detail-value">
                        {accountData.profile.experience || 'Не указан'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'groups' && (
              <div className="groups-section">
                <div className="section-header">
                  <h3>Мои группы</h3>
                  <p>Управление группами и список учеников</p>
                </div>
                
                {loadingGroups ? (
                  <div className="loading-state">
                    <div className="loader small"></div>
                    <p>Загрузка групп...</p>
                  </div>
                ) : trainerGroups.length > 0 ? (
                  <div className="groups-grid">
                    {trainerGroups.map(group => {
                      const regularStudents = group.students?.filter(s => s.roleId === 1).length || 0;
                      const vipStudents = group.students?.filter(s => s.roleId === 4).length || 0;
                      const totalStudents = group.students?.length || 0;
                      
                      return (
                        <div key={group.id} className="group-card">
                          <div className="group-header">
                            <h4>{group.name}</h4>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <span className={`group-type-badge ${group.groupTypeId === 1 ? 'open' : 'closed'}`}>
                                {group.groupTypeName || (group.groupTypeId === 1 ? 'Дети' : 'Взрослые')}
                              </span>
                              <span className="students-count-badge">
                                Учеников: {totalStudents}/{group.maxStudents}
                              </span>
                              <button 
                                className="expand-btn"
                                onClick={() => toggleGroupExpand(group.id)}
                              >
                                {expandedGroupId === group.id ? 'Свернуть' : 'Подробнее'}
                              </button>
                            </div>
                          </div>
                          
                          <div className="group-info">
                            {group.directionName && (
                              <div className="info-item">
                                <FaStar />
                                <span>Направление: {group.directionName}</span>
                              </div>
                            )}
                            {group.studioName && (
                              <div className="info-item">
                                <FaMapMarkerAlt />
                                <span>Филиал: {group.studioName}</span>
                              </div>
                            )}
                          </div>
                          
                          {group.schedules && group.schedules.length > 0 && (
                            <div className="group-schedule">
                              <h5>Расписание:</h5>
                              <ul className="schedule-list">
                                {group.schedules.map((schedule, index) => (
                                  <li key={index} className="schedule-item">
                                    <FaClock className="detail-icon"/>
                                    <span>
                                      {schedule.dayOfWeekName || `День ${schedule.dayOfWeek}`}: 
                                      {schedule.startTime} - {schedule.endTime}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {expandedGroupId === group.id && (
                            <div className="group-details-expanded">
                              {group.students && group.students.length > 0 ? (
                                <div className="students-section">
                                  <div className="students-header">
                                    <h5>Ученики группы ({totalStudents} чел.):</h5>
                                    <div className="students-summary">
                                      <span className="student-type-badge regular">
                                        Обычные: {regularStudents}
                                      </span>
                                      <span className="student-type-badge vip">
                                        VIP: {vipStudents}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  <div className="students-list">
                                    {group.students.map((student, index) => (
                                      <div key={index} className="student-card">
                                        <div className="student-info">
                                          <FaUser />
                                          <div className="student-details">
                                            <div className="student-name-row">
                                              <span className="student-name">{student.fullName}</span>
                                              {student.roleId && (
                                                <span 
                                                  className="student-role-badge"
                                                  style={{
                                                    backgroundColor: getStudentRoleColor(student.roleId) + '20',
                                                    color: getStudentRoleColor(student.roleId),
                                                    border: `1px solid ${getStudentRoleColor(student.roleId)}40`
                                                  }}
                                                >
                                                  {getStudentRoleName(student.roleId)}
                                                </span>
                                              )}
                                            </div>
                                            {student.email && student.email !== "Не указано" && (
                                              <div className="student-email">
                                                <FaEnvelope /> {student.email}
                                              </div>
                                            )}
                                            {student.phoneNumber && student.phoneNumber !== "Не указано" && (
                                              <div className="student-phone">
                                                <FaPhone /> {student.phoneNumber}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="no-students-message">
                                  <FaExclamationTriangle />
                                  <p>В группе пока нет учеников</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="no-data-message">
                    <FaUsers />
                    <p>У вас пока нет назначенных групп</p>
                    <button 
                      className="primary-btn"
                      onClick={fetchTrainerGroups}
                      style={{ marginTop: '15px' }}
                    >
                      Обновить список
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [loadingGroups, setLoadingGroups] = useState(false);
    const [expandedGroupId, setExpandedGroupId] = useState(null);
    const [activeAdminTab, setActiveAdminTab] = useState('groups');

    useEffect(() => {
      if (accountData?.profile?.roleId === 3) {
        if (activeAdminTab === 'users') {
          fetchAllUsers();
        } else if (activeAdminTab === 'groups') {
          fetchAllGroups();
        }
      }
    }, [activeAdminTab, accountData]);

    const fetchAllUsers = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        setLoadingUsers(true);
        const response = await fetch('http://localhost:5192/api/users', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const usersData = await response.json();
          setUsers(usersData);
        }
      } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
      } finally {
        setLoadingUsers(false);
      }
    };

    const fetchAllGroups = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        setLoadingGroups(true);
        
        const response = await fetch('http://localhost:5192/api/groups/all', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('All groups response status:', response.status);
        
        if (response.ok) {
          const groupsData = await response.json();
          console.log('All groups loaded:', groupsData);
          setGroups(groupsData);
        } else {
          console.error('Failed to load all groups:', response.status);
          const errorText = await response.text();
          console.error('Error response:', errorText);
        }
      } catch (error) {
        console.error('Ошибка загрузки групп:', error);
      } finally {
        setLoadingGroups(false);
      }
    };

    const toggleGroupExpand = (groupId) => {
      setExpandedGroupId(expandedGroupId === groupId ? null : groupId);
    };

    const updateUserRole = async (userId, newRoleId) => {
      const token = localStorage.getItem('token');
      if (!token) return;

      const getRoleName = (id) => {
        switch(id) {
          case 1: return 'клиента';
          case 2: return 'тренера';
          case 4: return 'VIP клиента';
          default: return 'пользователя';
        }
      };

      const confirmMessage = `Изменить роль пользователя на "${getRoleName(newRoleId)}"?`;
      
      if (!window.confirm(confirmMessage)) return;

      try {
        const requestBody = {
          roleId: newRoleId
        };

        console.log('Sending update role request:', {
          userId,
          newRoleId,
          requestBody
        });

        const response = await fetch(`http://localhost:5192/api/users/${userId}/role`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        });

        console.log('Update role response status:', response.status);
        console.log('Update role response headers:', response.headers);

        if (response.ok) {
          alert('Роль пользователя успешно обновлена');
          fetchAllUsers(); 
        } else {
          const errorText = await response.text();
          console.error('Update role error response:', errorText);
          
          let errorMessage = 'Ошибка при обновлении роли';
          try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorMessage;
          } catch (e) {
            errorMessage = errorText || errorMessage;
          }
          
          alert(`Ошибка: ${errorMessage}`);
        }
      } catch (error) {
        console.error('Network error:', error);
        alert(`Сетевая ошибка: ${error.message}`);
      }
    };

    const getRoleName = (roleId) => {
      switch(roleId) {
        case 1: return 'Клиент';
        case 2: return 'Тренер';
        case 3: return 'Администратор';
        case 4: return 'VIP клиент'; 
        default: return `Роль ${roleId}`;
      }
    };

    const getRoleColor = (roleId) => {
      switch(roleId) {
        case 1: return '#00ff88';
        case 2: return '#ffaa00';
        case 3: return '#8c00ff'; 
        case 4: return '#ff4444'; 
        default: return '#cccccc';
      }
    };

    const getTotalClientsCount = () => {
      return users.filter(u => u.roleId === 1 || u.roleId === 4).length;
    };

    const getRegularClientsCount = () => {
      return users.filter(u => u.roleId === 1).length;
    };

    const getVIPClientsCount = () => {
      return users.filter(u => u.roleId === 4).length;
    };

    return (
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <h1>ПАНЕЛЬ АДМИНИСТРАТОРА</h1>
          <div className="user-welcome">
            <h2>{accountData.profile.fullName}</h2>
          </div>
        </div>

        <div className="tabs-container">
          <div className="tabs">
            <button 
              className={`tab ${activeAdminTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveAdminTab('profile')}
            >
              <FaUser /> Профиль
            </button>
            <button 
              className={`tab ${activeAdminTab === 'groups' ? 'active' : ''}`}
              onClick={() => setActiveAdminTab('groups')}
            >
              <FaUsers /> Группы
            </button>
            <button 
              className={`tab ${activeAdminTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveAdminTab('users')}
            >
              <FaUsers /> Пользователи
            </button>
            <button 
              className={`tab ${activeAdminTab === 'statistics' ? 'active' : ''}`}
              onClick={() => setActiveAdminTab('statistics')}
            >
              <FaChartBar /> Статистика
            </button>
          </div>

          <div className="tab-content">
            {activeAdminTab === 'profile' && (
              <div className="profile-section">
                <div className="profile-card">
                  <div className="profile-header">
                    <div className="avatar">
                      <FaUser />
                    </div>
                    <div className="profile-info">
                      <h3>{accountData.profile.fullName}</h3>
                      <p>Администратор</p>
                    </div>
                  </div>
                  
                  <div className="profile-details">
                    <div className="detail-item">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{accountData.profile.email}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Телефон:</span>
                      <span className="detail-value">
                        {accountData.profile.phoneNumber || 'Не указан'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Дата регистрации:</span>
                      <span className="detail-value">
                        {new Date(accountData.profile.createdAt).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeAdminTab === 'groups' && (
              <div className="groups-section">
                <div className="section-header">
                  <h3>Все группы</h3>
                  <p>Просмотр детальной информации</p>
                </div>
                
                {loadingGroups ? (
                  <div className="loading-state">
                    <div className="loader small"></div>
                    <p>Загрузка групп...</p>
                  </div>
                ) : groups.length > 0 ? (
                  <div className="groups-grid">
                    {groups.map(group => (
                      <div key={group.id} className="group-card">
                        <div className="group-header">
                          <h4>{group.name}</h4>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <span className={`group-type-badge ${group.groupTypeId === 1 ? 'open' : 'closed'}`}>
                              {group.groupTypeName || (group.groupTypeId === 1 ? 'Дети' : 'Взрослые')}
                            </span>
                            <span className={`group-type-badge ${group.currentStudents >= group.maxStudents ? 'closed' : 'open'}`}>
                              {group.currentStudents >= group.maxStudents ? 'Заполнена' : 'Есть места'}
                            </span>
                            <span className="students-count-badge">
                              {group.currentStudents || 0}/{group.maxStudents || 0}
                            </span>
                            <button 
                              className="expand-btn"
                              onClick={() => toggleGroupExpand(group.id)}
                            >
                              {expandedGroupId === group.id ? 'Свернуть' : 'Подробнее'}
                            </button>
                          </div>
                        </div>
                        
                        <div className="group-info">
                          <div className="info-item">
                            <FaUser />
                            <span>Тренер: {group.trainerName || 'Не назначен'}</span>
                          </div>
                          {group.directionName && (
                            <div className="info-item">
                              <FaStar />
                              <span>Направление: {group.directionName}</span>
                            </div>
                          )}
                          {group.studioName && (
                            <div className="info-item">
                              <FaMapMarkerAlt />
                              <span>Филиал: {group.studioName}</span>
                            </div>
                          )}
                        </div>
                        
                        {group.schedules && group.schedules.length > 0 ? (
                          <div className="group-schedule">
                            <h5>Расписание:</h5>
                            <ul className="schedule-list">
                              {group.schedules.map((schedule, index) => (
                                <li key={index} className="schedule-item">
                                  <FaClock />
                                  <span>
                                    {schedule.dayOfWeekName || `День ${schedule.dayOfWeek}`}: 
                                    {schedule.startTime} - {schedule.endTime}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div className="no-data-message" style={{ padding: '10px', margin: '15px 0' }}>
                            <FaExclamationTriangle />
                            <p>Расписание не назначено</p>
                          </div>
                        )}
                        
                        {expandedGroupId === group.id && (
                          <div className="group-details-expanded">
                            <div className="group-stats" style={{ marginBottom: '20px' }}>
                              <div className="stat-row">
                                <span>Всего учеников:</span>
                                <strong>{group.currentStudents || 0}</strong>
                              </div>
                              <div className="stat-row">
                                <span>Лимит группы:</span>
                                <strong>{group.maxStudents || 0}</strong>
                              </div>
                              <div className="stat-row">
                                <span>Свободных мест:</span>
                                <strong>{(group.maxStudents || 0) - (group.currentStudents || 0)}</strong>
                              </div>
                            </div>
                            
                            {group.students && group.students.length > 0 ? (
                              <div className="students-section">
                                <h5>Ученики группы ({group.students.length} чел.):</h5>
                                <div className="students-list">
                                  {group.students.map((student, index) => {
                                    const isVIP = student.roleId === 4;
                                    const isRegular = student.roleId === 1;
                                    
                                    return (
                                      <div key={index} className="student-card">
                                        <div className="student-info">
                                          <FaUser />
                                          <div>
                                            <div className="student-name">
                                              {student.fullName}
                                              {isVIP && (
                                                <span style={{
                                                  fontSize: '0.7rem',
                                                  color: '#ff4444',
                                                  marginLeft: '5px',
                                                  fontWeight: 'bold'
                                                }}>
                                                  (VIP)
                                                </span>
                                              )}
                                            </div>
                                            {student.email && student.email !== "Не указано" && (
                                              <div className="student-email">
                                                <FaEnvelope /> {student.email}
                                              </div>
                                            )}
                                            {student.phoneNumber && student.phoneNumber !== "Не указано" && (
                                              <div className="student-phone">
                                                <FaPhone /> {student.phoneNumber}
                                              </div>
                                            )}
                                            <div style={{
                                              fontSize: '0.7rem',
                                              color: isVIP ? '#ff4444' : '#00ff88',
                                              marginTop: '2px'
                                            }}>
                                              {getRoleName(student.roleId)}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : (
                              <div className="no-students-message">
                                <FaExclamationTriangle />
                                <p>В группе пока нет учеников</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-data-message">
                    <FaUsers />
                    <p>Группы не найдены</p>
                    <button 
                      className="primary-btn"
                      onClick={fetchAllGroups}
                      style={{ marginTop: '15px' }}
                    >
                      <FaCheckCircle /> Обновить список
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeAdminTab === 'users' && (
              <div className="users-section">
                <div className="section-header">
                  <h3>Пользователи системы</h3>
                  <p>Управление ролями и доступом пользователей</p>
                </div>
                
                {loadingUsers ? (
                  <div className="loading-state">
                    <div className="loader small"></div>
                    <p>Загрузка пользователей...</p>
                  </div>
                ) : users.length > 0 ? (
                  <div className="users-table-container">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>ФИО</th>
                          <th>Email</th>
                          <th>Телефон</th>
                          <th>Роль</th>
                          <th>Дата регистрации</th>
                          <th>Действия</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(user => {
                          const isAdmin = user.roleId === 3;
                          const isTrainer = user.roleId === 2;
                          const isVIP = user.roleId === 4;
                          const isRegularClient = user.roleId === 1;
                          
                          return (
                            <tr key={user.id}>
                              <td>
                                <div className="user-cell">
                                  <div className="user-avatar-small">
                                    <FaUser />
                                  </div>
                                  <span>{user.fullName}</span>
                                </div>
                              </td>
                              <td>{user.email}</td>
                              <td>{user.phoneNumber || 'Не указан'}</td>
                              <td>
                                <span className="role-badge" style={{ 
                                  backgroundColor: getRoleColor(user.roleId) + '20',
                                  color: getRoleColor(user.roleId),
                                  border: `1px solid ${getRoleColor(user.roleId)}40`
                                }}>
                                  {getRoleName(user.roleId)}
                                </span>
                              </td>
                              <td>
                                {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                              </td>
                              <td>
                                <div className="user-actions">
                                  {!isAdmin && (
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                      {!isTrainer && !isVIP && (
                                        <button 
                                          className="action-btn make-trainer"
                                          onClick={() => updateUserRole(user.id, 2)}
                                          title="Назначить тренером"
                                        >
                                          <FaUserPlus /> Тренер
                                        </button>
                                      )}
                                      
                                      {isTrainer && (
                                        <button 
                                          className="action-btn make-client"
                                          onClick={() => updateUserRole(user.id, 1)}
                                          title="Сделать обычным клиентом"
                                        >
                                          <FaUserMinus /> Клиент
                                        </button>
                                      )}
                                      
                                      {isRegularClient && (
                                        <button 
                                          className="action-btn make-vip"
                                          onClick={() => updateUserRole(user.id, 4)}
                                          title="Сделать VIP клиентом"
                                          style={{
                                            background: 'rgba(255, 68, 68, 0.15)',
                                            color: '#ff4444',
                                            border: '1px solid rgba(255, 68, 68, 0.3)'
                                          }}
                                        >
                                          <FaStar /> VIP
                                        </button>
                                      )}
                                      
                                      {isVIP && (
                                        <button 
                                          className="action-btn make-client"
                                          onClick={() => updateUserRole(user.id, 1)}
                                          title="Сделать обычным клиентом"
                                        >
                                          <FaUserMinus /> Обычный
                                        </button>
                                      )}
                                      
                                      {isTrainer && (
                                        <button 
                                          className="action-btn make-vip"
                                          onClick={() => updateUserRole(user.id, 4)}
                                          title="Сделать VIP клиентом"
                                          style={{
                                            background: 'rgba(255, 68, 68, 0.15)',
                                            color: '#ff4444',
                                            border: '1px solid rgba(255, 68, 68, 0.3)'
                                          }}
                                        >
                                          <FaStar /> VIP
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="no-data-message">
                    <FaUsers />
                    <p>Пользователи не найдены</p>
                  </div>
                )}
              </div>
            )}

            {activeAdminTab === 'statistics' && (
              <div className="statistics-section">
                <div className="section-header">
                  <h3>Статистика системы</h3>
                  <p>Общая аналитика по филиалам, тренерам и направлениям</p>
                </div>
                
                {accountData.statistics ? (
                  <>
                    <div className="stats-overview">
                      <div className="stats-grid">
                        <div className="stat-card">
                          <h4>Филиалы</h4>
                          <p className="stat-number">{accountData.statistics.branches || 0}</p>
                        </div>
                        <div className="stat-card">
                          <h4>Тренеры</h4>
                          <p className="stat-number">{accountData.statistics.teachers || 0}</p>
                        </div>
                        <div className="stat-card">
                          <h4>Направления</h4>
                          <p className="stat-number">{accountData.statistics.directionsCount || 0}</p>
                        </div>
                        <div className="stat-card">
                          <h4>Группы</h4>
                          <p className="stat-number">{groups.length || accountData.statistics.groups || 0}</p>
                        </div>
                        <div className="stat-card">
                          <h4>Всего клиентов</h4>
                          <p className="stat-number">{getTotalClientsCount()}</p>
                          <div style={{
                            fontSize: '0.8rem',
                            color: 'rgba(255, 255, 255, 0.7)',
                            marginTop: '5px'
                          }}>
                          </div>
                        </div>
                        <div className="stat-card">
                          <h4>Всего пользователей</h4>
                          <p className="stat-number">{users.length}</p>
                          <div style={{
                            fontSize: '0.8rem',
                            color: 'rgba(255, 255, 255, 0.7)',
                            marginTop: '5px'
                          }}>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="stats-detailed" style={{ marginTop: '30px' }}>
                      <h4 style={{ marginBottom: '15px', color: 'white' }}>Детальная статистика по пользователям</h4>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '15px'
                      }}>
                        <div style={{
                          background: 'rgba(40, 40, 40, 0.5)',
                          borderRadius: '10px',
                          padding: '15px'
                        }}>
                          <h5 style={{ color: '#00ff88', marginBottom: '10px' }}>Обычные клиенты</h5>
                          <div className="stat-number" style={{ fontSize: '1.8rem' }}>
                            {getRegularClientsCount()}
                          </div>
                        </div>
                        
                        <div style={{
                          background: 'rgba(40, 40, 40, 0.5)',
                          borderRadius: '10px',
                          padding: '15px'
                        }}>
                          <h5 style={{ color: '#ff4444', marginBottom: '10px' }}>VIP клиенты</h5>
                          <div className="stat-number" style={{ fontSize: '1.8rem' }}>
                            {getVIPClientsCount()}
                          </div>
                        </div>
                        
                        <div style={{
                          background: 'rgba(40, 40, 40, 0.5)',
                          borderRadius: '10px',
                          padding: '15px'
                        }}>
                          <h5 style={{ color: '#ffaa00', marginBottom: '10px' }}>Тренеры</h5>
                          <div className="stat-number" style={{ fontSize: '1.8rem' }}>
                            {users.filter(u => u.roleId === 2).length}
                          </div>
                        </div>
                        
                        <div style={{
                          background: 'rgba(40, 40, 40, 0.5)',
                          borderRadius: '10px',
                          padding: '15px'
                        }}>
                          <h5 style={{ color: '#8c00ff', marginBottom: '10px' }}>Администраторы</h5>
                          <div className="stat-number" style={{ fontSize: '1.8rem' }}>
                            {users.filter(u => u.roleId === 3).length}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="no-data-message">
                    <FaChartBar />
                    <p>Статистика недоступна</p>
                    <button 
                      className="primary-btn"
                      onClick={() => window.location.reload()}
                      style={{ marginTop: '15px' }}
                    >
                      Обновить данные
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Загрузка данных...</p>
      </div>
    );
  }

  if (!accountData) {
    return (
      <div className="error-screen">
        <FaExclamationTriangle />
        <h2>Не удалось загрузить данные</h2>
        <button 
          className="primary-btn"
          onClick={() => window.location.reload()}
        >
          Обновить страницу
        </button>
      </div>
    );
  }

  switch (accountData.profile.roleId) {
    case 1: 
      return <ClientDashboard />;
    case 2: 
      return <TrainerDashboard />;
    case 3: 
      return <AdminDashboard />;
    case 4: 
      return <ClientDashboard />;
    default:
      return (
        <div className="error-screen">
          <h2>Неизвестная роль пользователя</h2>
          <p>Обратитесь к администратору</p>
        </div>
      );
  }
};

export default PersonalAccount;