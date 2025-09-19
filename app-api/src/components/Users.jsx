import React, { useState, useEffect } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role_name === 'администратор') {
      fetchUsers();
    } else {
      showNotification('Доступ запрещен. Только для администраторов', 'error');
      setLoading(false);
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:8888/api/users');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.data);
      } else {
        showNotification(data.message, 'error');
      }
    } catch (error) {
      showNotification('Ошибка при загрузке пользователей', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
    <div className="users-container">
      <h2>Управление пользователями</h2>
      
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Имя</th>
              <th>Email</th>
              <th>Телефон</th>
              <th>Роль</th>
              <th>Дата регистрации</th>
              <th>Адрес</th>
            </tr>
          </thead>
          <tbody>
            {users.map(userItem => (
              <tr key={userItem.id}>
                <td>{userItem.id}</td>
                <td>{userItem.full_name}</td>
                <td>{userItem.email}</td>
                <td>{userItem.phone || 'Не указан'}</td>
                <td>
                  <span className={`role-badge role-${userItem.role_id}`}>
                    {userItem.role_id === 2 ? 'администратор' : 'покупатель'}
                  </span>
                </td>
                <td>{formatDate(userItem.created_at)}</td>
                <td>{userItem.default_address || 'Не указан'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.length === 0 && (
        <div className="empty-list">
          <p>Пользователи не найдены</p>
        </div>
      )}
    </div>
  );
};

export default Users;