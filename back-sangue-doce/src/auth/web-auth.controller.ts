import { createHash } from "node:crypto";
import { PrismaService } from "@app/@infra/database/prisma.service";
import {
  Body,
  Controller,
  ExecutionContext,
  Get,
  Header,
  HttpCode,
  Injectable,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard as PassportAuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";
import { z } from "zod";
import { AuthService } from "./auth.service";
import { auth } from "./better-auth/better-auth.instance";
import { Public } from "./decorators/public.decorator";
import { verifyEmailLoginCodeSchema } from "./dto/verify-email-login-code.dto";
import type { GoogleAuthUser } from "./types/google-auth-user.type";

const GOOGLE_STATE_COOKIE = "sangue_doce_google_state";
const GOOGLE_FLOW_TTL_MS = 5 * 60 * 1000;
const googleFlowValue = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const googleCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/auth/google",
};
const verifyCodeBody = verifyEmailLoginCodeSchema.extend({ rememberMe: z.boolean().optional() });

function googleVerificationId(state: string) {
  return `google-handoff:${state}`;
}

@Injectable()
export class GoogleFlowGuard extends PassportAuthGuard("google") {
  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    response.setHeader("Referrer-Policy", "no-referrer");
    const state = googleFlowValue.safeParse(request.query.state);

    if (!state.success) throw new UnauthorizedException();

    if (request.path.endsWith("/callback")) {
      const cookie = request.headers.cookie
        ?.split(/;\s*/)
        .find((value) => value.startsWith(`${GOOGLE_STATE_COOKIE}=`));
      if (cookie !== `${GOOGLE_STATE_COOKIE}=${state.data}`) {
        throw new UnauthorizedException();
      }

      response.clearCookie(GOOGLE_STATE_COOKIE, googleCookieOptions);
    } else {
      response.cookie(GOOGLE_STATE_COOKIE, state.data, {
        ...googleCookieOptions,
        maxAge: GOOGLE_FLOW_TTL_MS,
      });
    }

    return { state: state.data };
  }
}

@Controller("auth")
@Public()
export class WebAuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  @Post("web/email-code/verify")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async verifyEmailCode(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    const result = verifyCodeBody.safeParse(body);
    if (!result.success) throw new UnauthorizedException("Codigo invalido ou expirado.");

    const user = await this.authService.authenticateEmailCode(result.data);
    return this.startSession(user.toPublic().id, result.data.rememberMe === true, response);
  }

  @Get("google")
  @UseGuards(GoogleFlowGuard)
  googleLogin() {}

  @Get("google/callback")
  @UseGuards(GoogleFlowGuard)
  async googleCallback(
    @Req() request: Request & { user?: GoogleAuthUser },
    @Res() response: Response,
  ) {
    const state = googleFlowValue.parse(request.query.state);
    if (!request.user) throw new UnauthorizedException();

    const id = googleVerificationId(state);
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.verification.deleteMany({
        where: { identifier: "google-handoff", expiresAt: { lte: now } },
      }),
      this.prisma.verification.create({
        data: {
          id,
          identifier: "google-handoff",
          value: request.user.id,
          expiresAt: new Date(now.getTime() + GOOGLE_FLOW_TTL_MS),
        },
      }),
    ]);

    return response.redirect(
      new URL(
        "/api/auth/google/callback",
        process.env.FRONTEND_URL ?? "http://localhost:3010",
      ).toString(),
    );
  }

  @Post("web/google/complete")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async completeGoogle(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    const result = z.object({ proof: googleFlowValue }).safeParse(body);
    if (!result.success) throw new UnauthorizedException();

    const state = createHash("sha256").update(result.data.proof).digest("base64url");
    const id = googleVerificationId(state);
    const handoff = await this.prisma.verification.findUnique({ where: { id } });
    if (!handoff) throw new UnauthorizedException();

    const { count } = await this.prisma.verification.deleteMany({
      where: { id, expiresAt: { gt: new Date() } },
    });
    if (count !== 1) throw new UnauthorizedException();

    return this.startSession(handoff.value, true, response);
  }

  private async startSession(userId: string, rememberMe: boolean, response: Response) {
    const profile = await this.authService.getProfileById(userId);
    const session = await auth.api.createVerifiedWebSession({
      body: { userId, rememberMe },
      asResponse: true,
    });
    if (!session.ok) throw new UnauthorizedException();

    for (const cookie of session.headers.getSetCookie()) {
      response.append("Set-Cookie", cookie);
    }

    return { profile };
  }
}
