import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  autoConnect: false, // Connect manually in components
});

export default socket;