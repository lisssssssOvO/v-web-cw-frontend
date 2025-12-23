import React from 'react';
import './ScheduleTable.css';
import { 
  FaUser, 
  FaClock,
  FaUserFriends,
  FaCalendarDay,
  FaCalendarAlt,
  FaCheckCircle,
  FaLock
} from 'react-icons/fa';
import Button from '../Button/Button.jsx';

const ScheduleTable = ({ 
  schedule, 
  onSignUp, 
  onCancelRegistration,
  isAuthenticated, 
  currentWeekOffset,
  userRegistrations = [],
  userRoleId = null
}) => {
  const getShortDayName = (dayNumber) => {
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    return days[dayNumber - 1] || '';
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`;
    }
    return timeStr;
  };

  const formatDateForHeader = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('.');
    if (parts.length >= 2) {
      return `${parts[0]}.${parts[1]}`;
    }
    return dateStr;
  };

  const formatDateForCard = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('.');
    if (parts.length >= 3) {
      const day = parts[0];
      const monthIndex = parseInt(parts[1]) - 1;
      const monthNames = [
        'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
      ];
      const monthName = monthIndex >= 0 && monthIndex < 12 ? monthNames[monthIndex] : parts[1];
      return `${day} ${monthName}`;
    }
    return dateStr;
  };

  const getDayHeaders = () => {
    if (!schedule.length || !schedule[0].days) return [];
    return schedule[0].days.map(day => ({
      dayName: day.day,
      date: day.formattedDate,
      isPast: day.isPast,
      isToday: day.isToday
    }));
  };

  const dayHeaders = getDayHeaders();

  if (!schedule.length || !dayHeaders.length) {
    return (
      <div className="schedule-table-container">
        <div className="no-data-message">
          <p>Нет данных для отображения</p>
        </div>
      </div>
    );
  }

  return (
    <div className="schedule-table-container">
      <div className="table-wrapper">
        <table className="schedule-table">
          <thead>
            <tr>
              <th className="time-header">Время</th>
              {dayHeaders.map((day, index) => (
                <th key={index} className="day-header">
                  <div className="day-header-content">
                    <div className="day-name">{getShortDayName(index + 1)}</div>
                    <div className="day-date">{formatDateForHeader(day.date)}</div>
                    <div className="day-status">
                      {day.isToday && <span className="today-badge">Сегодня</span>}
                      {(day.isPast || currentWeekOffset !== 0) && (
                        <span className="past-badge">Просмотр</span>
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.map((timeSlot, timeIndex) => (
              <tr key={`time-${timeIndex}`} className="time-row">
                <td className="time-cell">
                  <div className="time-label">{timeSlot.time}</div>
                </td>
                {timeSlot.days.map((day, dayIndex) => (
                  <td key={`day-${dayIndex}`} className="day-cell">
                    {day.classes.map((classItem, classIndex) => {
                      const isUserRegistered = userRegistrations.some(reg => 
                        reg.scheduleId === classItem.scheduleId
                      );
                      
                      const userRegistration = userRegistrations.find(reg => 
                        reg.scheduleId === classItem.scheduleId
                      );
                      
                      const isClosedGroup = classItem.groupType === 'closed';
                      
                      const canSignUpToClosedGroup = userRoleId === 4;  
                      
                      const isRegistrationDisabled = 
                        classItem.isPast || 
                        currentWeekOffset !== 0 || 
                        classItem.freeSpots === 0 ||
                        (isClosedGroup && !canSignUpToClosedGroup && !isUserRegistered);
                      
                      const isClosedForCurrentUser = isClosedGroup && !canSignUpToClosedGroup && !isUserRegistered;
                      
                      const canCancelRegistration = 
                        isUserRegistered && 
                        !classItem.isPast && 
                        currentWeekOffset === 0;
                      
                      return (
                        <div 
                          key={`class-${classIndex}`} 
                          className={`class-card ${classItem.groupType} ${classItem.freeSpots === 0 ? 'booked' : ''} ${classItem.isPast ? 'past-date' : ''} ${isUserRegistered ? 'user-registered' : ''} ${isClosedForCurrentUser ? 'closed-for-user' : ''}`}
                        >
                          <div className="class-header">
                            <h4 className="class-name">{classItem.name}</h4>
                            <span className={`class-type ${classItem.groupType}`}>
                              {classItem.groupType === 'open' ? 'Открытая' : 'Закрытая'}
                              {isClosedGroup && !canSignUpToClosedGroup && !isUserRegistered && (
                                <FaLock className="closed-lock-icon" />
                              )}
                            </span>
                            {isUserRegistered && (
                              <span className="registered-badge">
                                <FaCheckCircle className="registered-icon" />
                                <span>Вы записаны</span>
                              </span>
                            )}
                          </div>
                          
                          <div className="class-details">
                            <div className="detail-row">
                              <FaUser className="detail-icon" />
                              <span className="detail-text">{classItem.teacher}</span>
                            </div>
                            <div className="detail-row">
                              <FaClock className="detail-icon" />
                              <span className="detail-text">{classItem.duration}</span>
                            </div>
                            <div className="detail-row">
                              <FaCalendarDay className="detail-icon" />
                              <span className="detail-text">
                                {formatTime(classItem.startTime)} – {formatTime(classItem.endTime)}
                              </span>
                            </div>
                            <div className="detail-row">
                              <FaCalendarAlt className="detail-icon" />
                              <span className="detail-text">
                                {formatDateForCard(classItem.formattedDate)}
                              </span>
                            </div>
                            <div className="detail-row">
                              <FaUserFriends className="detail-icon" />
                              <span className={`detail-text ${classItem.freeSpots === 0 ? 'no-spots' : ''}`}>
                                {classItem.freeSpots > 0 ? (
                                  `${classItem.freeSpots} из ${classItem.maxSpots || 15} мест`
                                ) : (
                                  'Мест нет'
                                )}
                              </span>
                            </div>
                          </div>
                          
                          <div className="class-actions">
                            {isUserRegistered ? (
                              <Button 
                                onClick={() => onCancelRegistration(userRegistration)}
                                variant="danger"
                                size="small"
                                fullWidth
                                disabled={!canCancelRegistration}
                              >
                                {canCancelRegistration ? 'ОТМЕНА' : 'НЕЛЬЗЯ ОТМЕНИТЬ'}
                              </Button>
                            ) : (
                              <>
                                {isClosedForCurrentUser ? (
                                  <div className="closed-access-message">
                                    <FaLock className="lock-icon" />
                                    <span>Только для членов группы</span>
                                  </div>
                                ) : (
                                  <Button 
                                    onClick={() => onSignUp(classItem)}
                                    variant={isRegistrationDisabled ? "secondary" : "primary"}
                                    size="small"
                                    disabled={isRegistrationDisabled}
                                    fullWidth
                                  >
                                    {isRegistrationDisabled ? (
                                      classItem.freeSpots === 0 ? 'МЕСТ НЕТ' : 'ТОЛЬКО ПРОСМОТР'
                                    ) : 'ЗАПИСАТЬСЯ'}
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    
                    {day.classes.length === 0 && (
                      <div className="empty-slot">
                        <span className="empty-text">—</span>
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="table-legend">
        <div className="legend-item">
          <span className="legend-color open"></span>
          <span>Открытая группа</span>
        </div>
        <div className="legend-item">
          <span className="legend-color registered"></span>
          <span>Вы записаны</span>
        </div>
        <div className="legend-item">
          <span className="legend-color closed"></span>
          <span>Закрытая группа</span>
        </div>
        <div className="legend-item">
          <span className="legend-color booked"></span>
          <span>Нет свободных мест</span>
        </div>
        <div className="legend-item">
          <span className="legend-color closed-access"></span>
          <span>Доступ ограничен</span>
        </div>
      </div>
    </div>
  );
};

export default ScheduleTable;