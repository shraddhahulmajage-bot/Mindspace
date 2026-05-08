const db = require('../config/db');
const gamification = require('../services/gamificationService');

exports.getTasks = async (req, res) => {
    try {
        const userId = req.user.id;
        const [tasks] = await db.query('SELECT * FROM daily_tasks WHERE user_id = ? AND logged_at = CURDATE()', [userId]);

        if (tasks.length === 0) {
            // Generate basic tasks for today
            const defaultTasks = [
                { name: "Morning Hydration", desc: "Drink 500ml of water" },
                { name: "Mindful Movement", desc: "15-minute walk outside" },
                { name: "Gratitude Journal", desc: "Write 3 things you're thankful for" },
                { name: "Digital Sunset", desc: "No screens after 9:00 PM" }
            ];
            for (const t of defaultTasks) {
                await db.query('INSERT INTO daily_tasks (user_id, task_name, task_description, logged_at) VALUES (?, ?, ?, CURDATE())', [userId, t.name, t.desc]);
            }
            const [newTasks] = await db.query('SELECT * FROM daily_tasks WHERE user_id = ? AND logged_at = CURDATE()', [userId]);
            return res.json(newTasks);
        }

        res.json(tasks);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.addTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const { taskName, taskDescription } = req.body;

        if (!taskName || taskName.trim().length === 0) {
            return res.status(400).json({ message: 'Task name is required' });
        }

        const [result] = await db.query(
            'INSERT INTO daily_tasks (user_id, task_name, task_description, logged_at) VALUES (?, ?, ?, CURDATE())',
            [userId, taskName.trim(), (taskDescription || '').trim()]
        );

        const [newTask] = await db.query('SELECT * FROM daily_tasks WHERE id = ?', [result.insertId]);
        res.json(newTask[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.completeTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const { taskId } = req.body;

        await db.query('UPDATE daily_tasks SET completed = TRUE WHERE id = ? AND user_id = ?', [taskId, userId]);

        const stats = await gamification.addXP(userId, 20); // 20 XP for task completion

        res.json({ message: 'Task completed', stats });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
