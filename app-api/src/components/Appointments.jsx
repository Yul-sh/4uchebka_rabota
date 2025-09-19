import React, { useState, useEffect } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const { user } = useAuth();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const url = user.role_id === 1 
        ? `http://localhost:8888/api/appointments/user/${user.id}`
        : 'http://localhost:8888/api/appointments';
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setAppointments(data.data);
      } else {
        showNotification(data.message, 'error');
      }
    } catch (error) {
      showNotification('Ошибка при загрузке заказов', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'новый': 'status-new',
      'подтвержден': 'status-confirmed',
      'в процессе': 'status-processing',
      'доставлен': 'status-delivered',
      'отменен': 'status-cancelled'
    };
    
    const statusLabels = {
      'новый': 'Новый',
      'подтвержден': 'Подтвержден',
      'в процессе': 'В процессе',
      'доставлен': 'Доставлен',
      'отменен': 'Отменен'
    };

    return (
      <span className={`status-badge ${statusClasses[status] || ''}`}>
        {statusLabels[status] || status}
      </span>
    );
  };

  if (loading) return <div className="loading">Загрузка заказов...</div>;

  return (
    <div className="appointments-container">
      <h2>{user.role_id === 1 ? 'Мои заказы' : 'Все заказы'}</h2>
      
      {appointments.length === 0 ? (
        <div className="empty-list">
          <p>Заказов пока нет</p>
          {user.role_id === 1 && (
            <button 
              onClick={() => window.location.href = '/services'}
              className="btn-primary"
              title="Перейти к выбору услуг"
            >
              Сделать заказ
            </button>
          )}
        </div>
      ) : (
        <div className="appointments-list">
          {appointments.map(appointment => (
            <div key={appointment.id} className="appointment-card">
              <div className="appointment-header">
                <h4>Заказ #{appointment.id}</h4>
                {getStatusBadge(appointment.status)}
              </div>
              
              <div className="appointment-details">
                <div className="detail-row">
                  <span className="detail-label">Сумма:</span>
                  <span className="detail-value">{appointment.total_amount} ₽</span>
                </div>
                
                <div className="detail-row">
                  <span className="detail-label">Адрес доставки:</span>
                  <span className="detail-value">{appointment.delivery_address}</span>
                </div>
                
                <div className="detail-row">
                  <span className="detail-label">Дата доставки:</span>
                  <span className="detail-value">
                    {new Date(appointment.delivery_date).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="detail-row">
                  <span className="detail-label">Создан:</span>
                  <span className="detail-value">
                    {new Date(appointment.created_at).toLocaleString()}
                  </span>
                </div>
                
                {appointment.user_name && (
                  <div className="detail-row">
                    <span className="detail-label">Клиент:</span>
                    <span className="detail-value">{appointment.user_name}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Appointments;