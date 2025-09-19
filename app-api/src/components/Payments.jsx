import React, { useState, useEffect } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role_name === 'администратор') {
      fetchPayments();
    } else {
      showNotification('Доступ запрещен. Только для администраторов', 'error');
      setLoading(false);
    }
  }, [user]);

  const fetchPayments = async () => {
    try {
      const response = await fetch('http://localhost:8888/api/payments');
      const data = await response.json();
      
      if (data.success) {
        setPayments(data.data);
      } else {
        showNotification(data.message, 'error');
      }
    } catch (error) {
      showNotification('Ошибка при загрузке платежей', 'error');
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

  const getStatusBadge = (status) => {
    const statusClasses = {
      'оплачено': 'status-completed',
      'ожидание': 'status-pending',
      'ошибка': 'status-error'
    };
    
    const statusLabels = {
      'оплачено': 'Оплачено',
      'ожидание': 'Ожидание',
      'ошибка': 'Ошибка'
    };

    return (
      <span className={`status-badge ${statusClasses[status] || ''}`}>
        {statusLabels[status] || status}
      </span>
    );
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
    <div className="payments-container">
      <h2>Управление платежами</h2>
      
      <div className="payments-table-container">
        <table className="payments-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Заказ</th>
              <th>Сумма</th>
              <th>Статус</th>
              <th>Метод</th>
              <th>Дата</th>
              <th>Клиент</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(payment => (
              <tr key={payment.id}>
                <td>{payment.id}</td>
                <td>#{payment.appointment_id}</td>
                <td>{payment.amount} ₽</td>
                <td>{getStatusBadge(payment.status)}</td>
                <td>{payment.method}</td>
                <td>{formatDate(payment.created_at)}</td>
                <td>{payment.user_name || 'Неизвестно'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payments.length === 0 && (
        <div className="empty-list">
          <p>Платежи не найдены</p>
        </div>
      )}
    </div>
  );
};

export default Payments;