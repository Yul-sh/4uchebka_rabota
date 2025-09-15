import { useState, useEffect } from 'react'

const Roles = () => {
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchRoles()
  }, [])

  const fetchRoles = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('http://localhost:8888/api/roles')
      
      if (!response.ok) {
        throw new Error('Ошибка загрузки ролей')
      }
      
      const data = await response.json()
      setRoles(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Загрузка ролей...</div>
  if (error) return <div className="error">Ошибка: {error}</div>

  return (
    <div className="table-container">
      <h2>Роли</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Название роли</th>
          </tr>
        </thead>
        <tbody>
          {roles.map(role => (
            <tr key={role.role_id}>
              <td>{role.role_id}</td>
              <td>{role.role_name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Roles