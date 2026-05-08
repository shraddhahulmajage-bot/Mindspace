const db = require('./backend/config/db');

async function checkCollation() {
    try {
        const [result] = await db.query("SHOW FULL COLUMNS FROM users");
        console.log('Columns information:', result);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkCollation();
