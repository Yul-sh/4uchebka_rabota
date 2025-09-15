import { useState, useEffect } from 'react'

const Appointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('http://localhost:8888/api/appointments')
      
      if (!response.ok) {
        throw new Error('Ошибка загрузки записей')
      }
      
      const data = await response.json()
      setAppointments(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Загрузка записей...</div>
  if (error) return <div className="error">Ошибка: {error}</div>

  return (
    <div className="table-container">
      <h2>Записи на прием</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Клиент</th>
            <th>Услуга</th>
            <th>Сотрудник</th>
            <th>Дата записи</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map(appointment => (
            <tr key={appointment.appointment_id}>
              <td>{appointment.appointment_id}</td>
              <td>{appointment.user_surname} {appointment.user_name}</td>
              <td>{appointment.service_name}</td>
              <td>{appointment.employee_surname} {appointment.employee_name}</td>
              <td>{appointment.appointment_date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Appointments