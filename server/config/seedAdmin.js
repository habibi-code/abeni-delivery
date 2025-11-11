import User from "../models/User.js";

export const seedAdmin = async () => {
    try {
      const existingAdmin = await User.findOne({ role: 'admin' });
  
      if (existingAdmin) {
        console.log('Admin already exists:', existingAdmin.email);
        return;
      }
  
      const admin = await User.create({
        name: 'Abeni',
        email: 'abeni2829@gmail.com',
        password: 'Abeni2829@#', // Make sure your User model hashes it
        phone: '0928092976',
        role: 'admin',
      });
  
      console.log('Admin created successfully:', admin.email);
    } catch (error) {
      console.error('Error seeding admin:', error.message);
    }
  };