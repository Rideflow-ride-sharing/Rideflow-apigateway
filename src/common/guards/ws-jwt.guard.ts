import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { ErrorMessages } from '../constants';

@Injectable()
export class WsJwtGuard implements CanActivate {
  private readonly logger = new Logger(WsJwtGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient<Socket>();
      const token = this.extractTokenFromSocket(client);

      if (!token) {
        this.logger.error('No token found in WebSocket connection');
        throw new WsException(ErrorMessages.TOKEN_NOT_FOUND);
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET') ,
      });

      // Attach user payload to the socket data
      client.data.user = payload;
      return true;
    } catch (err) {
      this.logger.error(`WebSocket authentication failed: ${err.message}`);
      throw new WsException(ErrorMessages.INVALID_TOKEN);
    }
  }

  private extractTokenFromSocket(client: Socket): string | undefined {
    // Try to get token from handshake headers (e.g. standard Bearer token)
    const authorization = client.handshake.headers.authorization;
    if (authorization) {
      const [type, token] = authorization.split(' ');
      if (type === 'Bearer' && token) {
        return token;
      }
    }
    
    // Fallback: Check handshake auth payload if they pass it via socket.io auth object
    const authPayload = client.handshake.auth?.token;
    if (authPayload) {
      return authPayload;
    }

    return undefined;
  }
}
