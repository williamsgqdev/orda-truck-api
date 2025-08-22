import { Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { BaseWsExceptionFilter, WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Catch()
export class WsExceptionsFilter extends BaseWsExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof HttpException) {
      const client = host.switchToWs().getClient<Socket>();
      const response = exception.getResponse();
      const wsException = new WsException(response);
      console.log({ wsException, response });

      client.emit('error', response);
      super.catch(wsException, host);
    } else {
      super.catch(exception, host);
    }
  }
}
