import mongoose from 'mongoose';



// env file data
// PORT=5000
// MONGODB_URI=mongodb+srv://shukladitya22_db_user:Shukla7303605613@cluster0.ewpsayi.mongodb.net/novelbook?retryWrites=true&w=majority&appName=Cluster0






const connectDB = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'novelbook',
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 60000,
      retryWrites: true,
      w: 'majority',
    });
    
    // Wait for connection to be fully ready
    await new Promise((resolve, reject) => {
      if (conn.connection.readyState === 1) {
        resolve();
      } else {
        conn.connection.once('connected', resolve);
        setTimeout(() => reject(new Error('Connection timeout')), 10000);
      }
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`✅ Database Name: ${conn.connection.name}`);
    console.log(`✅ Connection State: ${conn.connection.readyState}`);
    return conn;
  } catch (error) {
    console.error(`❌ Database Connection Error: ${error.message}`);
    throw error;
  }
};

export default connectDB;