import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://riddhimamishra004_db_user:BSWR4mRAaiJtUlAD@nmcdata.nutggkl.mongodb.net/?appName=nmcdata', {
      serverSelectionTimeoutMS: 4000,
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Make sure MongoDB is running and MONGO_URI in .env is correct.');
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});

export default mongoose;
