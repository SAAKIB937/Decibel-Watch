import { useEffect } from 'react';

export const useToast = () => {
  const toast = ({ title, description, variant }: { 
    title: string; 
    description: string; 
    variant?: 'default' | 'destructive' 
  }) => {
    console.log(`[TOAST ${variant || 'default'}] ${title}: ${description}`);
    
    // Simple browser notification (you can replace with a proper toast library)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: description,
        icon: '/favicon.ico',
      });
    }
  };

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return { toast };
};
