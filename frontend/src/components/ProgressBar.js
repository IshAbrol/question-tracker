import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ checkedQuestions, totalQuestions, percentage }) => {
  return (
    <div className="progress-container">
      <div className="progress-info">
        <span className="progress-label">Progress</span>
        <span className="progress-count">{checkedQuestions} / {totalQuestions}</span>
      </div>
      <div className="progress-bar-wrapper">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <span className="progress-percentage">{percentage.toFixed(1)}%</span>
      </div>
    </div>
  );
};

export default ProgressBar;
