import { UserRole } from '../context/AuthContext';

export const getDashboardPath = (role: UserRole) => {
  switch (role) {
    case 'admin':
      return '/dashboard/admin';
    case 'shop_owner':
      return '/dashboard/shop';
    case 'delivery_driver':
      return '/dashboard/driver';
    case 'student':
    default:
      return '/dashboard/student';
  }
};

