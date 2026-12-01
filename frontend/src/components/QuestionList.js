import React from 'react';
import './QuestionList.css';

const QuestionList = ({ questions, onCheckToggle, isSaving }) => {
  if (questions.length === 0) {
    return <div className="empty-state">No questions available</div>;
  }

  return (
    <div className="question-list">
      {questions.map((question) => (
        <div key={question.id} className="question-item">
          <div className="checkbox-wrapper">
            <input
              type="checkbox"
              id={`q-${question.id}`}
              checked={question.is_checked}
              onChange={(e) => onCheckToggle(question.id, e.target.checked)}
              disabled={isSaving}
              className="question-checkbox"
            />
            <label htmlFor={`q-${question.id}`} className="checkbox-label"></label>
          </div>

          <div className="question-content">
            <p className="question-text">{question.question_text}</p>

            <div className="question-meta">
              {question.techs && question.techs.length > 0 && (
                <div className="techs">
                  {question.techs.map((tech) => (
                    <span key={tech} className="tech-badge">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
              {question.is_scenario && (
                <span className="scenario-badge">Scenario</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default QuestionList;
