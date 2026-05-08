const db = require('./backend/config/db');

async function checkUsers() {
    try {
        const [users] = await db.query('SELECT id, username, email, password_hash FROM users');
        console.log('Users in database:', users);
        process.exit(0);
    } catch (error) {
        console.error('Error fetching users:', error);
        process.exit(1);
    }
}

checkUsers();
