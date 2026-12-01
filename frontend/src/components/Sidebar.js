import React from 'react';
import './Sidebar.css';

const Sidebar = ({ fields, selectedField, onSelectField, stats }) => {
  const getFieldStats = (field) => {
    return stats.find(s => s.field === field);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>Categories</h1>
      </div>

      <nav className="sidebar-nav">
        {fields.map((field) => {
          const fieldStats = getFieldStats(field.field);
          return (
            <button
              key={field.field}
              className={`sidebar-item ${selectedField === field.field ? 'active' : ''}`}
              onClick={() => onSelectField(field.field)}
            >
              <span className="field-name">{field.field}</span>
              {fieldStats && (
                <span className="field-progress">
                  {fieldStats.checked_questions}/{fieldStats.total_questions}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
