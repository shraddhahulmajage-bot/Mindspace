const db = require('./backend/config/db');

async function checkPasswords() {
    try {
        const [users] = await db.query('SELECT id, email, password_hash FROM users');
        users.forEach(user => {
            const isHash = user.password_hash.startsWith('$2');
            console.log(`User ${user.id} (${user.email}): Has valid hash format: ${isHash}`);
            if (!isHash) {
                console.log(`  Actual value: "${user.password_hash}"`);
            }
        });
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

checkPasswords();
