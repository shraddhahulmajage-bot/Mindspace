const db = require('./backend/config/db');

async function checkSpaces() {
    try {
        const [users] = await db.query('SELECT id, email FROM users');
        users.forEach(user => {
            const trimmed = user.email.trim();
            if (trimmed !== user.email) {
                console.log(`User ${user.id} has spaces in email: "${user.email}"`);
            }
        });
        console.log('Check completed.');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

checkSpaces();
