const db = require('./backend/config/db');
const bcrypt = require('bcryptjs');

async function testAuth() {
    const email = 'testuser@example.com';
    const password = 'Password123!';
    const username = 'testuser';

    try {
        console.log('Cleaning up test user...');
        await db.query('DELETE FROM users WHERE email = ?', [email]);

        console.log('Registering test user...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        await db.query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        console.log('User registered.');

        console.log('Attempting login...');
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            console.log('Login FAILED: User not found in DB');
            process.exit(1);
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (isMatch) {
            console.log('Login SUCCESS: Password matches');
        } else {
            console.log('Login FAILED: Password mismatch');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error during test:', error);
        process.exit(1);
    }
}

testAuth();
