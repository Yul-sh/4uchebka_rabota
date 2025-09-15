import { useState, useEffect } from 'react'

const Payments = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('http://localhost:8888/api/payments')
      
      if (!response.ok) {
        throw new Error('Ошибка загрузки платежей')
      }
      
      const data = await response.json()
      setPayments(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Загрузка платежей...</div>
  if (error) return <div className="error">Ошибка: {error}</div>

  return (
    <div className="table-container">
      <h2>Платежи</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Клиент</th>
            <th>Услуга</th>
            <th>Дата записи</th>
            <th>Сумма</th>
            <th>Дата платежа</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(payment => (
            <tr key={payment.payment_id}>
              <td>{payment.payment_id}</td>
              <td>{payment.user_surname} {payment.user_name}</td>
              <td>{payment.service_name}</td>
              <td>{payment.appointment_date}</td>
              <td>{payment.amount} руб.</td>
              <td>{payment.payment_date}</td>
              <td>{payment.is_paid ? 'Оплачен' : 'Не оплачен'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Payments