import { io } from 'socket.io-client';

// Connects to the same address as the page (Vite forwards it to the backend).
export const createSocket = () => io();
