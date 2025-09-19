const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const {Pool} = require('pg');
const bcrypt = require('bcrypt');
const port = 8888;

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: process.env.DB_USER ||'postgres', 
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_DATABASE || 'sweet_shop_db',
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

app.post('/api/register', async (req, res) => {
    try {
        const { full_name, email, password, phone } = req.body;
        
        if (!full_name || !email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'Все обязательные поля должны быть заполнены' 
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: 'Некорректный формат email' 
            });
        }

        if (password.length < 6) {
            return res.status(400).json({ 
                success: false,
                message: 'Пароль должен содержать минимум 6 символов' 
            });
        }

        const userExists = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (userExists.rows.length > 0) {
            return res.status(400).json({ 
                success: false,
                message: 'Пользователь с таким email уже существует' 
            });
        }

        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        const result = await pool.query(
            `INSERT INTO users (full_name, email, password_hash, phone, role_id)
             VALUES ($1, $2, $3, $4, 1)
             RETURNING id, full_name, email, phone, role_id`,
            [full_name, email, passwordHash, phone]
        );

        const newUser = result.rows[0];
        
        res.status(201).json({
            success: true,
            message: 'Регистрация прошла успешно! Теперь вы можете войти в систему.',
            user: {
                id: newUser.id,
                full_name: newUser.full_name,
                email: newUser.email,
                phone: newUser.phone,
                role_id: newUser.role_id
            }
        });
    } catch (error) {
        console.error('Ошибка при регистрации:', error);
        res.status(500).json({ 
            success: false,
            message: 'Произошла ошибка при регистрации. Попробуйте еще раз.' 
        });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'Email и пароль обязательны для входа' 
            });
        }

        const result = await pool.query(
            `SELECT u.id, u.full_name, u.phone, u.email, 
                    u.role_id, r.name as role_name, u.password_hash
             FROM users u 
             LEFT JOIN roles r ON u.role_id = r.id
             WHERE u.email = $1`,
            [email]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ 
                success: false,
                message: 'Неверный email или пароль' 
            });
        }
        
        const user = result.rows[0];
        
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false,
                message: 'Неверный email или пароль' 
            });
        }
        
        res.json({
            success: true,
            message: 'Вход выполнен успешно! Добро пожаловать!',
            user: {
                id: user.id,
                full_name: user.full_name,
                phone: user.phone,
                email: user.email,
                role_id: user.role_id,
                role_name: user.role_name
            }
        });
    } catch (error) {
        console.error('Ошибка при авторизации:', error);
        res.status(500).json({ 
            success: false,
            message: 'Произошла ошибка при входе. Попробуйте еще раз.' 
        });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.*, r.name as role_name 
            FROM users u 
            LEFT JOIN roles r ON u.role_id = r.id 
            ORDER BY u.created_at DESC
        `);
        const users = result.rows;
        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Ошибка при получении пользователей:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке пользователей' 
        });
    }
});

app.get('/api/roles', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM roles ORDER BY id');
        const roles = result.rows;
        res.status(200).json({
            success: true,
            data: roles
        });
    } catch (error) {
        console.error('Ошибка при получении ролей:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке ролей' 
        });
    }
});

app.get('/api/brands', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM brands ORDER BY name');
        const brands = result.rows;
        res.status(200).json({
            success: true,
            data: brands
        });
    } catch (error) {
        console.error('Ошибка при получении брендов:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке брендов' 
        });
    }
});

app.get('/api/services', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT s.*, b.name as brand_name 
            FROM services s 
            LEFT JOIN brands b ON s.brand_id = b.id 
            ORDER BY s.name
        `);
        const services = result.rows;
        res.status(200).json({
            success: true,
            data: services
        });
    } catch (error) {
        console.error('Ошибка при получении услуг:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке услуг' 
        });
    }
});

app.get('/api/services/category/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const result = await pool.query(`
            SELECT s.*, b.name as brand_name 
            FROM services s 
            LEFT JOIN brands b ON s.brand_id = b.id 
            WHERE s.category = $1 
            ORDER BY s.name
        `, [category]);
        
        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Ошибка при получении услуг по категории:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке услуг' 
        });
    }
});

app.get('/api/appointments', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT a.*, u.full_name as user_name 
            FROM appointments a 
            LEFT JOIN users u ON a.user_id = u.id
            ORDER BY a.created_at DESC
        `);
        const appointments = result.rows;
        res.status(200).json({
            success: true,
            data: appointments
        });
    } catch (error) {
        console.error('Ошибка при получении заказов:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке заказов' 
        });
    }
});

app.get('/api/appointments/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const result = await pool.query(`
            SELECT a.*, u.full_name as user_name 
            FROM appointments a 
            LEFT JOIN users u ON a.user_id = u.id
            WHERE a.user_id = $1
            ORDER BY a.created_at DESC
        `, [userId]);

        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Ошибка при получении заказов пользователя:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке заказов' 
        });
    }
});

app.get('/api/payments', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT p.*, a.id as appointment_id, u.full_name as user_name 
            FROM payments p 
            LEFT JOIN appointments a ON p.appointment_id = a.id
            LEFT JOIN users u ON a.user_id = u.id
            ORDER BY p.created_at DESC
        `);
        const payments = result.rows;
        res.status(200).json({
            success: true,
            data: payments
        });
    } catch (error) {
        console.error('Ошибка при получении платежей:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке платежей' 
        });
    }
});

app.get('/api/cart', async (req, res) => {
    try {
        const { user_id } = req.query;
        if (!user_id) {
            return res.status(400).json({ 
                success: false,
                message: 'ID пользователя обязателен' 
            });
        }

        const result = await pool.query(`
            SELECT c.*, s.name as service_name, s.price, s.description, s.category, b.name as brand_name
            FROM cart c
            LEFT JOIN services s ON c.service_id = s.id
            LEFT JOIN brands b ON s.brand_id = b.id
            WHERE c.user_id = $1
            ORDER BY s.name
        `, [user_id]);

        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Ошибка при получении корзины:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке корзины' 
        });
    }
});

app.post('/api/cart', async (req, res) => {
    try {
        const { user_id, service_id, quantity = 1 } = req.body;

        if (!user_id || !service_id) {
            return res.status(400).json({ 
                success: false,
                message: 'ID пользователя и услуги обязательны' 
            });
        }

        const existingItem = await pool.query(
            'SELECT * FROM cart WHERE user_id = $1 AND service_id = $2',
            [user_id, service_id]
        );

        if (existingItem.rows.length > 0) {
            await pool.query(
                'UPDATE cart SET quantity = quantity + $1 WHERE user_id = $2 AND service_id = $3',
                [quantity, user_id, service_id]
            );
        } else {
            await pool.query(
                'INSERT INTO cart (user_id, service_id, quantity) VALUES ($1, $2, $3)',
                [user_id, service_id, quantity]
            );
        }

        res.status(200).json({
            success: true,
            message: 'Товар добавлен в корзину'
        });
    } catch (error) {
        console.error('Ошибка при добавлении в корзину:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при добавлении товара в корзину' 
        });
    }
});

app.put('/api/cart', async (req, res) => {
    try {
        const { user_id, service_id, quantity } = req.body;

        if (!user_id || !service_id || !quantity) {
            return res.status(400).json({ 
                success: false,
                message: 'Все параметры обязательны' 
            });
        }

        await pool.query(
            'UPDATE cart SET quantity = $1 WHERE user_id = $2 AND service_id = $3',
            [quantity, user_id, service_id]
        );

        res.status(200).json({
            success: true,
            message: 'Количество обновлено'
        });
    } catch (error) {
        console.error('Ошибка при обновлении корзины:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при обновлении корзины' 
        });
    }
});


app.delete('/api/cart', async (req, res) => {
    try {
        const { user_id, service_id } = req.body;

        if (!user_id || !service_id) {
            return res.status(400).json({ 
                success: false,
                message: 'ID пользователя и услуги обязательны' 
            });
        }

        await pool.query(
            'DELETE FROM cart WHERE user_id = $1 AND service_id = $2',
            [user_id, service_id]
        );

        res.status(200).json({
            success: true,
            message: 'Товар удален из корзины'
        });
    } catch (error) {
        console.error('Ошибка при удалении из корзины:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при удалении товара из корзины' 
        });
    }
});

app.get('/api/reviews', async (req, res) => {
    try {
        const { service_id } = req.query;
        let query = `
            SELECT r.*, u.full_name as user_name, s.name as service_name
            FROM reviews r
            LEFT JOIN users u ON r.user_id = u.id
            LEFT JOIN services s ON r.service_id = s.id
        `;
        let params = [];

        if (service_id) {
            query += ' WHERE r.service_id = $1';
            params.push(service_id);
        }

        query += ' ORDER BY r.created_at DESC';

        const result = await pool.query(query, params);
        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Ошибка при получении отзывов:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при загрузке отзывов' 
        });
    }
});

app.post('/api/reviews', async (req, res) => {
    try {
        const { user_id, service_id, rating, comment } = req.body;

        if (!user_id || !service_id || !rating) {
            return res.status(400).json({ 
                success: false,
                message: 'Все обязательные поля должны быть заполнены' 
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ 
                success: false,
                message: 'Рейтинг должен быть от 1 до 5' 
            });
        }

        const result = await pool.query(
            `INSERT INTO reviews (user_id, service_id, rating, comment)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [user_id, service_id, rating, comment]
        );

        res.status(201).json({
            success: true,
            message: 'Отзыв успешно добавлен',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Ошибка при добавлении отзыва:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при добавлении отзыва' 
        });
    }
});

app.post('/api/appointments', async (req, res) => {
    try {
        const { user_id, delivery_address, delivery_date, items } = req.body;

        if (!user_id || !delivery_address || !delivery_date || !items || items.length === 0) {
            return res.status(400).json({ 
                success: false,
                message: 'Все обязательные поля должны быть заполнены' 
            });
        }

        const deliveryDate = new Date(delivery_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (deliveryDate < today) {
            return res.status(400).json({ 
                success: false,
                message: 'Дата доставки не может быть раньше текущей даты' 
            });
        }

        let totalAmount = 0;
        for (const item of items) {
            const serviceResult = await pool.query(
                'SELECT price FROM services WHERE id = $1',
                [item.service_id]
            );
            if (serviceResult.rows.length > 0) {
                totalAmount += serviceResult.rows[0].price * item.quantity;
            }
        }

        const appointmentResult = await pool.query(
            `INSERT INTO appointments (user_id, total_amount, delivery_address, delivery_date, status)
             VALUES ($1, $2, $3, $4, 'новый')
             RETURNING *`,
            [user_id, totalAmount, delivery_address, delivery_date]
        );

        const appointment = appointmentResult.rows[0];

        for (const item of items) {
            const serviceResult = await pool.query(
                'SELECT price FROM services WHERE id = $1',
                [item.service_id]
            );
            
            if (serviceResult.rows.length > 0) {
                await pool.query(
                    `INSERT INTO appointment_items (appointment_id, service_id, quantity, price_at_time)
                     VALUES ($1, $2, $3, $4)`,
                    [appointment.id, item.service_id, item.quantity, serviceResult.rows[0].price]
                );
            }
        }

        await pool.query(
            'DELETE FROM cart WHERE user_id = $1',
            [user_id]
        );

        res.status(201).json({
            success: true,
            message: 'Заказ успешно оформлен!',
            data: appointment
        });
    } catch (error) {
        console.error('Ошибка при создании заказа:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при оформлении заказа' 
        });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, phone, default_address } = req.body;

        const result = await pool.query(
            `UPDATE users 
             SET full_name = $1, phone = $2, default_address = $3 
             WHERE id = $4 
             RETURNING id, full_name, email, phone, default_address, role_id`,
            [full_name, phone, default_address, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                message: 'Пользователь не найден' 
            });
        }

        res.status(200).json({
            success: true,
            message: 'Профиль успешно обновлен',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Ошибка при обновлении профиля:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при обновлении профиля' 
        });
    }
});

app.put('/api/users/:id/password', async (req, res) => {
    try {
        const { id } = req.params;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ 
                success: false,
                message: 'Текущий и новый пароль обязательны' 
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ 
                success: false,
                message: 'Новый пароль должен содержать минимум 6 символов' 
            });
        }

        const userResult = await pool.query(
            'SELECT password_hash FROM users WHERE id = $1',
            [id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                message: 'Пользователь не найден' 
            });
        }

        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({ 
                success: false,
                message: 'Неверный текущий пароль' 
            });
        }

        const saltRounds = 10;
        const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

        await pool.query(
            'UPDATE users SET password_hash = $1 WHERE id = $2',
            [newPasswordHash, id]
        );

        res.status(200).json({
            success: true,
            message: 'Пароль успешно изменен'
        });
    } catch (error) {
        console.error('Ошибка при смене пароля:', error);
        res.status(500).json({ 
            success: false,
            message: 'Ошибка при изменении пароля' 
        });
    }
});

app.listen(port, () => console.log('Сервер запущен на порту', port));