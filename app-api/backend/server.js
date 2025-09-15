const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const {Pool} = require('pg'); 
const port = 8888;

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json()); 

const pool = new Pool({
    user: process.env.DB_USER ||'postgres', 
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_DATABASE || 'cosmetic',
    password: process.env.DB_PASSWORD || 123,
    port: process.env.DB_PORT || 5432,
    max: 20,
    idleTimeoutMillis: 30000
});

pool.on('connect', () => {
    console.log('Подключение к PostgreSQL установлено');
});

pool.on('error', (err) => {
    console.error('Ошибка подключения к PostgreSQL:', err);
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email и пароль обязательны' });
        }

        if (!/^\d+$/.test(password)) {
            return res.status(400).json({ error: 'Пароль должен содержать только цифры' });
        }

        console.log('Попытка входа:', email, 'Пароль:', password);

        const result = await pool.query(
            `SELECT u.user_id, u.surname, u.name, u.middle_name, u.phone, u.email, 
                    u.role_id, r.role_name, u.password
             FROM users u 
             LEFT JOIN roles r ON u.role_id = r.role_id
             WHERE u.email = $1 AND u.password::text = $2`,
            [email, password] 
        );
        
        if (result.rows.length === 0) {
            console.log('Пользователь не найден или неверный пароль');
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        const user = result.rows[0];
        console.log('Успешный вход пользователя:', user.email);
        
        res.json({
            user: {
                user_id: user.user_id,
                surname: user.surname,
                name: user.name,
                middle_name: user.middle_name,
                phone: user.phone,
                email: user.email,
                role_id: user.role_id,
                role_name: user.role_name
            }
        });
    } catch (error) {
        console.error('Ошибка при авторизации:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

app.get('/api/users', async (req, res)=> {
   const result = await pool.query('SELECT * FROM users');
   const users = result.rows;
   res.status(200).json(users);
});

app.get('/api/roles', async (req, res)=> {
   const result = await pool.query('SELECT * FROM roles');
   const  roles = result.rows;
   res.status(200).json(roles);
});

app.get('/api/services', async (req, res)=> {
   const result = await pool.query('SELECT * FROM services');
   const services = result.rows;
   res.status(200).json(services);
});

app.get('/api/appointments', async (req, res)=> {
   const result = await pool.query('SELECT * FROM appointments');
   const appointments = result.rows;
   res.status(200).json(appointments);
});

app.get('/api/payments', async (req, res)=> {
   const result = await pool.query('SELECT * FROM payments');
   const payments = result.rows;
   res.status(200).json(payments);
});

app.listen(port, ()=> console.log('! сервер запущен !'));