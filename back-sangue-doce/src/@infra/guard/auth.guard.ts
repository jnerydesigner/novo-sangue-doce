import { PrismaService } from "@app/@infra/database/prisma.service";
import { AuthService } from "@app/auth/auth.service";
import type { JwtPayload } from "@app/auth/types/jwt-payload.type";
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { fromNodeHeaders } from "better-auth/node";
import type { Request } from "express";
import { auth } from "../../auth/better-auth/better-auth.instance";
import { IS_PUBLIC_KEY } from "../../auth/decorators/public.decorator";

export type AuthenticatedRequest = Omit<Request, "user"> & {
  user?: JwtPayload;
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractTokenFromHeader(request);

    const bearer = token
      ? await this.jwtService.verifyAsync<JwtPayload>(token).catch(() => null)
      : null;

    if (bearer?.mobileSessionId) {
      const session = await this.prisma.mobileSession.findFirst({
        where: {
          id: bearer.mobileSessionId,
          userId: bearer.sub,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
      });

      if (!session) throw new UnauthorizedException();

      request.user = {
        ...(await this.authService.getProfileById(bearer.sub)),
        sessionAuthenticated: true,
      };
    } else {
      const payload = bearer ?? (await this.getBetterAuthPayload(request));
      if (!payload) throw new UnauthorizedException();

      request.user = payload;
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(" ") ?? [];

    return type === "Bearer" ? token : undefined;
  }

  private async getBetterAuthPayload(request: Request): Promise<JwtPayload | null> {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
      query: { disableRefresh: true },
    });

    if (!session?.user.id) return null;

    return {
      ...(await this.authService.getProfileById(session.user.id)),
      sessionAuthenticated: true,
    };
  }
}
