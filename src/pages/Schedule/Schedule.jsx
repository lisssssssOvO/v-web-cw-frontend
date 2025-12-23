import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ScheduleTable from '../../components/ScheduleTable/ScheduleTable';
import FilterPanel from '../../components/FilterPanel/FilterPanel';
import './Schedule.css';
import { FaInfoCircle } from 'react-icons/fa';

const Schedule = ({ isAuthenticated }) => {
  const [scheduleData, setScheduleData] = useState([]);
  const [filters, setFilters] = useState({
    studio: '',
    direction: '',
    teacher: '',
    groupType: ''
  });
  const [studios, setStudios] = useState([]);
  const [directions, setDirections] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [groupTypes, setGroupTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  
  const [userRegistrations, setUserRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [userRoleId, setUserRoleId] = useState(null);

  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const API_BASE_URL = 'http://localhost:5192/api';

  const getGroupTypeDisplayName = (typeId) => {
    switch(typeId) {
      case '1': return 'Открытая';
      case '2': return 'Закрытая';
      default: return 'Все типы';
    }
  };

  const getWeekDates = (weekOffset = 0) => {
    const today = new Date();
    const currentDay = today.getDay();
    const adjustedCurrentDay = currentDay === 0 ? 7 : currentDay;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() - (adjustedCurrentDay - 1));
    monday.setDate(monday.getDate() + (weekOffset * 7));
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      weekDates.push({
        date: date,
        dayOfWeek: i + 1,
        formattedDate: formatDate(date),
        isPast: isDateInPast(date, today, weekOffset),
        isToday: isSameDay(date, today) && weekOffset === 0
      });
    }
    
    return weekDates;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const isDateInPast = (checkDate, today, weekOffset) => {
    if (weekOffset === 0) {
      const checkDateOnly = new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate());
      const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      return checkDateOnly < todayOnly;
    }
    return weekOffset < 0;
  };

  const isSameDay = (date1, date2) => {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  };

  const getWeekName = (weekOffset) => {
    if (weekOffset === 0) return 'ТЕКУЩАЯ НЕДЕЛЯ';
    if (weekOffset === -1) return 'ПРОШЛАЯ НЕДЕЛЯ';
    if (weekOffset === 1) return 'СЛЕДУЮЩАЯ НЕДЕЛЯ';
    return weekOffset < 0 ? `НЕДЕЛЯ НАЗАД (${Math.abs(weekOffset)})` : `ЧЕРЕЗ НЕДЕЛЮ (${weekOffset})`;
  };

  const fetchUserRole = () => {
    if (!isAuthenticated) {
      setUserRoleId(null);
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const tokenParts = token.split('.');
        if (tokenParts.length === 3) {
          const payload = JSON.parse(atob(tokenParts[1]));
          
          let roleId = null;
          
          if (payload.roleId) {
            roleId = parseInt(payload.roleId);
          } else if (payload.role) {
            roleId = parseInt(payload.role);
          } else if (payload.RoleId) {
            roleId = parseInt(payload.RoleId);
          } else if (payload.Role) {
            roleId = parseInt(payload.Role);
          } else if (payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']) {
            const roleString = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
            roleId = parseInt(roleString);
          }
          
          console.log('Декодированный токен payload:', payload);
          console.log('Найденный roleId:', roleId);
          
          setUserRoleId(roleId);
        }
      }
    } catch (error) {
      console.error('Ошибка декодирования токена:', error);
      setUserRoleId(null);
    }
  };

  const fetchUserRegistrations = async () => {
    if (!isAuthenticated) {
      setUserRegistrations([]);
      return;
    }
    
    try {
      setLoadingRegistrations(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setUserRegistrations([]);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/registrations/my`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const activeRegistrations = data.filter(reg => reg.statusId === 1);
        setUserRegistrations(activeRegistrations);
      } else {
        setUserRegistrations([]);
      }
    } catch (error) {
      console.error('Ошибка загрузки записей пользователя:', error);
      setUserRegistrations([]);
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const getScheduleIdFromServer = async (classItem) => {
    try {
      if (classItem.scheduleRecord && classItem.scheduleRecord.id) {
        return classItem.scheduleRecord.id;
      }
      
      const url = `${API_BASE_URL}/schedules`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Ошибка ${response.status} при запросе расписаний`);
      }
      
      const allSchedules = await response.json();
      
      const foundSchedule = allSchedules.find(schedule => {
        if (schedule.groupId !== classItem.groupId) return false;
        if (schedule.dayOfWeek !== classItem.dayOfWeek) return false;
        
        const scheduleTime = String(schedule.startTime);
        const classTime = String(classItem.startTime);
        
        const scheduleHour = scheduleTime.includes(':') 
          ? scheduleTime.split(':')[0] 
          : scheduleTime.slice(0, 2);
        
        const classHour = classTime.includes(':') 
          ? classTime.split(':')[0] 
          : classTime.slice(0, 2);
        
        return scheduleHour === classHour;
      });
      
      if (!foundSchedule || !foundSchedule.id) {
        throw new Error('Расписание не найдено');
      }
      
      return foundSchedule.id;
      
    } catch (error) {
      console.error('Ошибка при получении scheduleId:', error);
      return null;
    }
  };

  const formatScheduleForTable = (schedules, groupTypesList, weekDates) => {
    if (!Array.isArray(schedules) || schedules.length === 0) {
      return [];
    }

    const times = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
    
    const timeSlots = times.map(time => ({
      time,
      days: weekDates.map(weekDate => ({
        day: getDayName(weekDate.dayOfWeek),
        date: weekDate.date,
        formattedDate: weekDate.formattedDate,
        dayNumber: weekDate.dayOfWeek,
        isPast: weekDate.isPast,
        isToday: weekDate.isToday,
        classes: []
      }))
    }));

    schedules.forEach(schedule => {
      if (schedule.startTime && schedule.dayOfWeek !== undefined && schedule.dayOfWeek >= 1 && schedule.dayOfWeek <= 7) {
        const timeStr = String(schedule.startTime);
        const hourPart = timeStr.includes(':') ? timeStr.split(':')[0] : timeStr.slice(0, 2);
        const hour = parseInt(hourPart);
        
        let timeSlot = times.find(t => {
          const slotHour = parseInt(t.split(':')[0]);
          return slotHour === hour;
        });
        
        if (!timeSlot && hour >= 9 && hour <= 20) {
          timeSlot = `${hour}:00`;
        }
        
        if (timeSlot) {
          const slotIndex = times.indexOf(timeSlot);
          const dayIndex = weekDates.findIndex(wd => wd.dayOfWeek === schedule.dayOfWeek);
          
          if (slotIndex !== -1 && dayIndex !== -1) {
            const maxSpots = schedule.maxStudents || 15;
            const freeSpots = schedule.freeSpots || 0;
            
            let groupType = 'open';
            if (schedule.groupTypeName) {
              const typeLower = schedule.groupTypeName.toLowerCase();
              groupType = typeLower.includes('open') || typeLower.includes('открыт') ? 'open' : 'closed';
            } else if (schedule.groupTypeId) {
              groupType = schedule.groupTypeId === 1 ? 'open' : 'closed';
            }
            
            const weekDate = weekDates[dayIndex];
            
            timeSlots[slotIndex].days[dayIndex].classes.push({
              scheduleId: schedule.id,
              groupId: schedule.groupId,
              dayOfWeek: schedule.dayOfWeek,
              startTime: schedule.startTime,
              endTime: schedule.endTime,
              date: weekDate.date,
              formattedDate: weekDate.formattedDate,
              isPast: weekDate.isPast,
              isToday: weekDate.isToday,
              
              name: schedule.name || 'Занятие',
              teacher: schedule.trainerName || 'Тренер',
              duration: `${schedule.duration || 60} мин`,
              freeSpots: freeSpots,
              maxSpots: maxSpots,
              groupType: groupType,
              
              scheduleRecord: schedule
            });
          }
        }
      }
    });

    return timeSlots;
  };

  const getDayName = (dayNumber) => {
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    return days[dayNumber - 1] || '';
  };

  const currentWeekDates = useMemo(() => {
    return getWeekDates(currentWeekOffset);
  }, [currentWeekOffset]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        
        const [studiosRes, directionsRes, groupTypesRes, teachersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/studios`),
          fetch(`${API_BASE_URL}/directions`),
          fetch(`${API_BASE_URL}/grouptypes`),
          fetch(`${API_BASE_URL}/auth/trainers`)
        ]);

        if (!studiosRes.ok) throw new Error(`Ошибка загрузки студий: ${studiosRes.status}`);
        if (!directionsRes.ok) throw new Error(`Ошибка загрузки направлений: ${directionsRes.status}`);
        
        const studiosData = await studiosRes.json();
        const directionsData = await directionsRes.json();
        
        let groupTypesData = [];
        if (groupTypesRes.ok) {
          groupTypesData = await groupTypesRes.json();
          
          groupTypesData = groupTypesData.map(type => ({
            id: type.id,
            name: type.name,
            description: getGroupTypeDescription(type.name)
          }));
        } else {
          groupTypesData = getDefaultGroupTypes();
        }
        
        setStudios(studiosData);
        setDirections(directionsData);
        setGroupTypes(groupTypesData);

        let teachersData = [];
        if (teachersRes.ok) {
          teachersData = await teachersRes.json();
        } else {
          teachersData = await fetchTrainersFromGroups();
        }
        setTeachers(teachersData);

      } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        setError('Не удалось загрузить данные для фильтров');
        setGroupTypes(getDefaultGroupTypes());
      } finally {
        setLoading(false);
      }
    };

    const getGroupTypeDescription = (name) => {
      const nameLower = name.toLowerCase();
      if (nameLower.includes('open') || nameLower.includes('открыт')) {
        return 'Открытая группа';
      } else if (nameLower.includes('closed') || nameLower.includes('закрыт')) {
        return 'Закрытая группа';
      }
      return 'Тип группы';
    };

    const getDefaultGroupTypes = () => {
      return [
        { id: 1, name: 'open', description: 'Открытая группа' },
        { id: 2, name: 'closed', description: 'Закрытая группа' }
      ];
    };

    const fetchTrainersFromGroups = async () => {
      try {
        const groupsRes = await fetch(`${API_BASE_URL}/groups`);
        if (groupsRes.ok) {
          const groupsData = await groupsRes.json();
          const trainerMap = new Map();
          groupsData.forEach(group => {
            if (group.userId && group.trainerName) {
              trainerMap.set(group.userId, {
                id: group.userId,
                fullName: group.trainerName
              });
            }
          });
          return Array.from(trainerMap.values());
        }
      } catch (error) {
        console.error('Ошибка загрузки тренеров:', error);
      }
      return [];
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchSchedule = async () => {
      if (!filters.studio) {
        setScheduleData([]);
        return;
      }

      try {
        setLoadingSchedule(true);
        setError(null);
        
        const params = new URLSearchParams();
        
        if (filters.studio) {
          const studioId = parseInt(filters.studio);
          if (!isNaN(studioId)) {
            params.append('studioId', studioId);
          }
        }
        
        if (filters.direction) params.append('directionId', filters.direction);
        if (filters.teacher) params.append('teacherId', filters.teacher);
        if (filters.groupType) params.append('groupTypeId', filters.groupType);

        const url = `${API_BASE_URL}/schedules/filtered?${params}`;
        
        const response = await fetch(url, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (!response.ok) {
          throw new Error(`Ошибка ${response.status}`);
        }
        
        const data = await response.json();
        setScheduleData(data);
        setError(null);

      } catch (error) {
        console.error('Ошибка загрузки расписания:', error);
        setError('Не удалось загрузить расписание');
        setScheduleData([]);
      } finally {
        setLoadingSchedule(false);
      }
    };

    fetchSchedule();
    
    if (isAuthenticated) {
      fetchUserRegistrations();
      fetchUserRole(); 
    } else {
      setUserRoleId(null);
    }
  }, [filters, isAuthenticated]);

  const formattedSchedule = useMemo(() => {
    return formatScheduleForTable(scheduleData, groupTypes, currentWeekDates);
  }, [scheduleData, groupTypes, currentWeekDates]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      studio: '',
      direction: '',
      teacher: '',
      groupType: ''
    });
    setScheduleData([]);
    setError(null);
  };

  const handlePrevWeek = () => {
    setCurrentWeekOffset(prev => prev - 1);
  };

  const handleNextWeek = () => {
    setCurrentWeekOffset(prev => prev + 1);
  };

  const handleCurrentWeek = () => {
    setCurrentWeekOffset(0);
  };

  const handleSignUp = async (classItem) => {
    console.log('Запись на занятие:', classItem);
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (classItem.isPast || currentWeekOffset !== 0) {
      alert('Запись доступна только на текущую неделю');
      return;
    }

    if (classItem.groupType === 'closed' && userRoleId !== 4) {
      alert('Запись в закрытую группу доступна только для членов группы');
      return;
    }

    const token = localStorage.getItem('token');
    
    if (!token) {
      navigate('/login');
      return;
    }

    let scheduleId = classItem.scheduleId || classItem.scheduleRecord?.id;
    
    if (!scheduleId) {
      scheduleId = await getScheduleIdFromServer(classItem);
    }
    
    if (!scheduleId) {
      alert('Ошибка: не удалось найти расписание');
      return;
    }

    try {
      const requestData = {
        scheduleId: scheduleId,
        statusId: 1
      };
      
      const response = await fetch(`${API_BASE_URL}/registrations`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const result = await response.json();
        
        if (result.message && result.message.includes('уже записаны')) {
          alert(result.message);
        } else {
          alert('Вы успешно записались на занятие!');
          await fetchUserRegistrations();
          await reloadScheduleData();
        }
      } else {
        const errorText = await response.text();
        alert(`Ошибка: ${errorText}`);
      }
    } catch (error) {
      console.error('Ошибка записи:', error);
      alert(`Не удалось записаться: ${error.message}`);
    }
  };

  const handleCancelRegistration = async (registration) => {
    console.log('Начало отмены записи:', {
      registrationId: registration.id,
      isAuthenticated,
      tokenExists: !!localStorage.getItem('token')
    });
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!registration || !registration.id) {
      alert('Ошибка: не найдена запись для отмены');
      return;
    }

    const confirmCancel = window.confirm(
      'Вы уверены, что хотите отменить запись на это занятие?\n'
    );
    
    if (!confirmCancel) return;

    const token = localStorage.getItem('token');
    
    try {
      console.log('Отправка DELETE запроса для ID:', registration.id);
      console.log('URL:', `${API_BASE_URL}/registrations/${registration.id}`);
      
      const response = await fetch(`${API_BASE_URL}/registrations/${registration.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Статус ответа:', response.status);
      console.log('Статус текст:', response.statusText);

      if (response.ok) {
        const result = await response.json();
        console.log('Успешный ответ:', result);
        alert(result.message || 'Запись успешно отменена');
        
        await fetchUserRegistrations();
        await reloadScheduleData();
      } else {
        const errorText = await response.text();
        console.error('Текст ошибки:', errorText);
        
        try {
          const errorJson = JSON.parse(errorText);
          alert(`Ошибка при отмене записи: ${errorJson.message || errorText}`);
        } catch {
          alert(`Ошибка при отмене записи: ${errorText}`);
        }
      }
    } catch (error) {
      console.error('Ошибка отмены записи:', error);
      alert(`Не удалось отменить запись: ${error.message}`);
    }
  };

  const reloadScheduleData = async () => {
    if (!filters.studio) return;
    
    try {
      const params = new URLSearchParams();
      params.append('studioId', filters.studio);
      if (filters.direction) params.append('directionId', filters.direction);
      if (filters.teacher) params.append('teacherId', filters.teacher);
      if (filters.groupType) params.append('groupTypeId', filters.groupType);
      
      const url = `${API_BASE_URL}/schedules/filtered?${params}`;
      const response = await fetch(url);
      
      if (response.ok) {
        const data = await response.json();
        setScheduleData(data);
      }
    } catch (error) {
      console.error('Ошибка при перезагрузке расписания:', error);
    }
  };

  const totalClasses = useMemo(() => {
    return formattedSchedule.reduce((total, timeSlot) => 
      total + timeSlot.days.reduce((dayTotal, day) => 
        dayTotal + day.classes.length, 0), 0
    );
  }, [formattedSchedule]);

  const selectedStudioName = studios.find(s => s.id.toString() === filters.studio)?.name || '';

  if (loading && !scheduleData.length) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Загрузка данных...</p>
      </div>
    );
  }

  return (
    <div className="schedule-page">
      <div className="schedule-header">
        <h1 className="page-title">РАСПИСАНИЕ ЗАНЯТИЙ</h1>
      </div>

      <FilterPanel 
        filters={filters}
        studios={studios}
        directions={directions}
        teachers={teachers}
        groupTypes={groupTypes}
        loading={loadingSchedule}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        error={error}
      />

      {filters.studio ? (
        <div className="schedule-container">
          <div className="week-navigation">
            <button 
              className="week-nav-button prev-week"
              onClick={handlePrevWeek}
              title="Предыдущая неделя"
            >
              ←
            </button>
            
            <div className="week-info">
              <h3>{getWeekName(currentWeekOffset)}</h3>
              
              <div className="week-dates">
                {currentWeekDates[0]?.formattedDate} - {currentWeekDates[6]?.formattedDate}
              </div>
              
              <div className="quick-week-links">
                <button 
                  className={`quick-week-link ${currentWeekOffset === -1 ? 'active' : ''}`}
                  onClick={() => setCurrentWeekOffset(-1)}
                >
                  Прошлая неделя
                </button>
                <button 
                  className={`quick-week-link ${currentWeekOffset === 0 ? 'active' : ''}`}
                  onClick={handleCurrentWeek}
                >
                  Текущая неделя
                </button>
                <button 
                  className={`quick-week-link ${currentWeekOffset === 1 ? 'active' : ''}`}
                  onClick={() => setCurrentWeekOffset(1)}
                >
                  Следующая неделя
                </button>
              </div>
            </div>
            
            <button 
              className="week-nav-button next-week"
              onClick={handleNextWeek}
              title="Следующая неделя"
            >
              →
            </button>
          </div>
          
          {currentWeekOffset !== 0 && (
            <div className="week-note">
              <FaInfoCircle className="note-icon" />
              <span>Запись на занятия доступна только на текущую неделю</span>
            </div>
          )}

          {loadingSchedule ? (
            <div className="loading-indicator">
              <div className="small-loader"></div>
              <p>Загрузка расписания...</p>
            </div>
          ) : (
            <>
              <div className="schedule-info">
                <h2>Расписание: {selectedStudioName}</h2>
                <p className="classes-count">Найдено занятий: {totalClasses}</p>
                {loadingRegistrations && (
                  <p className="registrations-loading">Загрузка ваших записей...</p>
                )}
                {filters.groupType && (
                  <p className="filter-info">
                    Тип группы: {getGroupTypeDisplayName(filters.groupType)}
                  </p>
                )}
                {isAuthenticated && userRoleId !== 4 && (
                  <p className="access-info">
                    Примечание: Закрытые группы доступны только для членов группы
                  </p>
                )}
              </div>

              {totalClasses > 0 ? (
                <ScheduleTable 
                  schedule={formattedSchedule}
                  onSignUp={handleSignUp}
                  onCancelRegistration={handleCancelRegistration}
                  isAuthenticated={isAuthenticated}
                  currentWeekOffset={currentWeekOffset}
                  userRegistrations={userRegistrations}
                  userRoleId={userRoleId} 
                />
              ) : (
                <div className="no-classes">
                  <p>Нет занятий по выбранным фильтрам</p>
                  <p>Попробуйте изменить параметры поиска</p>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="select-studio-prompt">
          <h3>Выберите студию для просмотра расписания</h3>
          <p>После выбора студии появится таблица с расписанием занятий</p>
        </div>
      )}
    </div>
  );
};

export default Schedule;