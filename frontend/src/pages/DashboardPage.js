import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { questionsAPI, progressAPI } from '../api';
import Sidebar from '../components/Sidebar';
import QuestionList from '../components/QuestionList';
import ProgressBar from '../components/ProgressBar';
import './DashboardPage.css';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [fields, setFields] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [stats, setStats] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
    total_pages: 0
  });

  useEffect(() => {
    loadFields();
    loadStats();
  }, []);

  const loadQuestions = useCallback(async (field, page = 1, perPage = 20) => {
    setIsLoading(true);
    try {
      const response = await questionsAPI.getQuestionsByField(field, page, perPage);
      setQuestions(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedField) {
      loadQuestions(selectedField, 1, 20);
    }
  }, [selectedField, loadQuestions]);

  const loadFields = async () => {
    try {
      const response = await questionsAPI.getFields();
      setFields(response.data);
      if (response.data.length > 0) {
        setSelectedField(response.data[0].field);
      }
    } catch (error) {
      console.error('Error loading fields:', error);
    }
  };

  const handlePageChange = (newPage) => {
    loadQuestions(selectedField, newPage, pagination.per_page);
  };

  const loadStats = async () => {
    try {
      const response = await progressAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleCheckToggle = async (questionId, isChecked) => {
    setIsSaving(true);
    try {
      await progressAPI.updateProgress(questionId, isChecked);

      // Update local state
      setQuestions(questions.map(q =>
        q.id === questionId ? { ...q, is_checked: isChecked } : q
      ));

      // Reload stats
      await loadStats();
    } catch (error) {
      console.error('Error updating progress:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAdminPanel = () => {
    navigate('/admin');
  };

  const { isDark, toggleTheme } = useTheme();
  const currentStats = stats.find(s => s.field === selectedField);

  return (
    <div className="dashboard-container">
      <Sidebar
        fields={fields}
        selectedField={selectedField}
        onSelectField={setSelectedField}
        stats={stats}
      />

      <div className="main-content">
        <header className="dashboard-header">
          <div className="header-left">
            <div className="header-branding">
              <div className="logo-mini">C</div>
              <div>
                <h2>{selectedField || 'Loading...'}</h2>
                {currentStats && (
                  <p className="field-info">
                    {currentStats.checked_questions} / {currentStats.total_questions}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="header-actions">
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
              {isDark ? '☀️' : '🌙'}
            </button>
            {user && user.role === 'admin' && (
              <button className="admin-button" onClick={handleAdminPanel} title="Go to Admin Panel">
                👨‍💼 Admin
              </button>
            )}
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {currentStats && (
          <ProgressBar
            checkedQuestions={currentStats.checked_questions}
            totalQuestions={currentStats.total_questions}
            percentage={currentStats.percentage}
          />
        )}

        <div className="questions-container">
          {isLoading ? (
            <div className="loading">Loading questions...</div>
          ) : (
            <>
              <QuestionList
                questions={questions}
                onCheckToggle={handleCheckToggle}
                isSaving={isSaving}
              />
              {pagination.total_pages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                  >
                    ← Previous
                  </button>
                  <span className="pagination-info">
                    Page {pagination.page} of {pagination.total_pages} ({pagination.total} total)
                  </span>
                  <button
                    className="pagination-btn"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.total_pages}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
