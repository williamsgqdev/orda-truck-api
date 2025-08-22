import { Socket } from 'socket.io';
import { User } from 'src/users/entities';

export interface AuthenticatedSocket extends Socket {
  user: User;
}
