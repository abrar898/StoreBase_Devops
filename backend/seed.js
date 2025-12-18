const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/storebase')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    });

// User Schema (simplified for seeding)
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, default: 'user' },
    storageUsed: { type: Number, default: 0 },
    storageLimit: { type: Number, default: 5368709120 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function seedDatabase() {
    try {
        // Check if users already exist
        const existingUser = await User.findOne({ email: 'user@gmail.com' });
        const existingAdmin = await User.findOne({ email: 'admin@gmail.com' });

        // Create default user
        if (!existingUser) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('user123', salt);

            await User.create({
                name: 'Demo User',
                email: 'user@gmail.com',
                password: hashedPassword,
                role: 'user',
                storageUsed: 0,
                storageLimit: 5368709120, // 5GB
                isActive: true
            });
            console.log('✅ Default user created: user@gmail.com / user123');
        } else {
            console.log('ℹ️  User already exists: user@gmail.com');
        }

        // Create admin user
        if (!existingAdmin) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            await User.create({
                name: 'Admin User',
                email: 'admin@gmail.com',
                password: hashedPassword,
                role: 'admin',
                storageUsed: 0,
                storageLimit: 107374182400, // 100GB
                isActive: true
            });
            console.log('✅ Admin user created: admin@gmail.com / admin123');
        } else {
            console.log('ℹ️  Admin already exists: admin@gmail.com');
        }

        console.log('\n📋 Default Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('👤 User:  user@gmail.com  / user123');
        console.log('🔐 Admin: admin@gmail.com / admin123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed');
        process.exit(0);
    }
}

seedDatabase();
