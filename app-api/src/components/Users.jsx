import { useState, useEffect } from 'react'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('http://localhost:8888/api/users')
      
      if (!response.ok) {
        throw new Error('Ошибка загрузки пользователей')
      }
      
      const data = await response.json()
      setUsers(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Загрузка пользователей...</div>
  if (error) return <div className="error">Ошибка: {error}</div>

  return (
    <div className="table-container">
      <h2>Пользователи</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Фамилия</th>
            <th>Имя</th>
            <th>Отчество</th>
            <th>Телефон</th>
            <th>Email</th>
            <th>Роль</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.user_id}>
              <td>{user.user_id}</td>
              <td>{user.surname}</td>
              <td>{user.name}</td>
              <td>{user.middle_name || '-'}</td>
              <td>{user.phone}</td>
              <td>{user.email}</td>
              <td>{user.role_name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Users