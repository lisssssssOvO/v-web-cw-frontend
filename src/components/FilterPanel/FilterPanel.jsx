import React from 'react';
import './FilterPanel.css';

const FilterPanel = ({ 
  filters, 
  studios, 
  directions, 
  teachers, 
  groupTypes,
  loading, 
  onFilterChange, 
  onResetFilters,
  error 
}) => {
  const getGroupTypeDisplayName = (name) => {
    switch(name?.toLowerCase()) {
      case 'open':
        return 'Открытая';
      case 'closed':
        return 'Закрытая';
      default:
        return name || 'Неизвестный';
    }
  };

  return (
    <div className="schedule-filters">
      <div className="filter-row">
        <div className="filter-group">
          <label>СТУДИИ:</label>
          <select 
            name="studio" 
            value={filters.studio} 
            onChange={onFilterChange}
            className="filter-select"
            disabled={loading}
          >
            <option value="">Выберите студию</option>
            {studios.map(studio => (
              <option key={studio.id} value={studio.id}>
                {studio.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>НАПРАВЛЕНИЯ:</label>
          <select 
            name="direction" 
            value={filters.direction} 
            onChange={onFilterChange}
            className="filter-select"
            disabled={loading}
          >
            <option value="">Все направления</option>
            {directions.map(dir => (
              <option key={dir.id} value={dir.id}>
                {dir.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>ТРЕНЕРЫ:</label>
          <select 
            name="teacher" 
            value={filters.teacher} 
            onChange={onFilterChange}
            className="filter-select"
            disabled={loading}
          >
            <option value="">Все тренеры</option>
            {teachers.map(teacher => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>ТИПЫ ГРУПП:</label>
          <select 
            name="groupType" 
            value={filters.groupType} 
            onChange={onFilterChange}
            className="filter-select"
            disabled={loading}
          >
            <option value="">Все типы</option>
            {groupTypes.map(type => (
              <option key={type.id} value={type.id}>
                {getGroupTypeDisplayName(type.name)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-actions">
        <button 
          onClick={onResetFilters}
          className="reset-btn"
          disabled={loading}
        >
          СБРОСИТЬ ФИЛЬТРЫ
        </button>
      </div>

      {error && (
        <div className="error-message">
          <div className="error-icon">⚠️</div>
          <div className="error-content">
            <h3>Ошибка</h3>
            <p>{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;