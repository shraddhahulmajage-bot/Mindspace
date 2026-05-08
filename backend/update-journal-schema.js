const db = require('./config/db');

async function updateSchema() {
    try {
        console.log("Updating journal_entries schema...");
        const [cols] = await db.query("SHOW COLUMNS FROM journal_entries LIKE 'title'");
        
        if (cols.length === 0) {
            await db.query(`ALTER TABLE journal_entries ADD COLUMN title VARCHAR(255) AFTER user_id`);
            console.log("Column 'title' added.");
        } else {
            console.log("Column 'title' already exists.");
        }
        
        console.log("Schema updated successfully!");
        process.exit(0);
    } catch (err) {
        console.error("Schema update failed:", err);
        process.exit(1);
    }
}

updateSchema();
