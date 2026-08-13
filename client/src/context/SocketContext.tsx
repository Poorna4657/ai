import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  lastNotification: string | null;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [lastNotification, setLastNotification] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    // Connect to Socket.IO backend
    const s = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      autoConnect: true
    });

    s.on('connect', () => {
      console.log('[WebSocket Client] Connected with ID:', s.id);
      setIsConnected(true);
    });

    s.on('disconnect', () => {
      console.log('[WebSocket Client] Disconnected');
      setIsConnected(false);
    });

    s.on('emergency_sos_broadcast', (data: any) => {
      setLastNotification(`EMERGENCY SOS ALERT: ${data.patientName} triggered SOS at ${data.sosAlert.address}`);
    });

    s.on('queue_updated', (data: any) => {
      setLastNotification(`Queue Update: ${data.type}`);
    });

    s.on('hospital_resources_updated', (data: any) => {
      setLastNotification(`Hospital Resource Telemetry Updated!`);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket && user?.hospitalId) {
      socket.emit('join_hospital', user.hospitalId);
    }
    if (socket && user?.patientId) {
      socket.emit('join_patient', user.patientId);
    }
  }, [socket, user]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, lastNotification }}>
      {children}
    </SocketContext.Provider>
  );
};

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
}
