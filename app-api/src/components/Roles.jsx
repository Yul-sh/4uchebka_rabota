import React, { useState, useEffect } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role_name === 'администратор') {
      fetchRoles();
    } else {
      showNotification('Доступ запрещен. Только для администраторов', 'error');
      setLoading(false);
    }
  }, [user]);

  const fetchRoles = async () => {
    try {
      const response = await fetch('http://localhost:8888/api/roles');
      const data = await response.json();
      
      if (data.success) {
        setRoles(data.data);
      } else {
        showNotification(data.message, 'error');
      }
    } catch (error) {
      showNotification('Ошибка при загрузке ролей', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Загрузка...</div>;

  if (!user || user.role_name !== 'администратор') {
    return (
      <div className="access-denied">
        <h2>Доступ запрещен</h2>
        <p>Эта страница доступна только администраторам</p>
      </div>
    );
  }

  return (
    <div className="roles-container">
      <h2>Управление ролями</h2>
      
      <div className="roles-list">
        {roles.map(role => (
          <div key={role.id} className="role-card">
            <h3>{role.name}</h3>
            <p>ID: {role.id}</p>
          </div>
        ))}
      </div>

      {roles.length === 0 && (
        <div className="empty-list">
          <p>Роли не найдены</p>
        </div>
      )}
    </div>
  );
};

export default Roles;