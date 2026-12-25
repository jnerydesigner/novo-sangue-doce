import {
  BadRequestException,
  Body,
  Controller,
  Header,
  HttpCode,
  HttpException,
  Logger,
  Post,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { z } from "zod";
import { Public } from "./decorators/public.decorator";
import { LoginDtoSchema } from "./dto/login.dto";
import { MobileSessionService } from "./mobile-session.service";

const refreshBody = z.object({ refresh_token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) });
const WINDOW_MS = 60_000;
const MAX_RATE_ENTRIES = 10_000;

@Controller("auth/mobile")
@Public()
export class MobileAuthController {
  private readonly logger = new Logger(MobileAuthController.name);
  private readonly attempts = new Map<string, number>();
  private nextReset = 0;

  constructor(private readonly sessions: MobileSessionService) {}

  @Post("login")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async login(@Body() body: unknown, @Req() request: Request) {
    this.checkRate(`login:ip:${this.address(request)}`, 300);
    const result = LoginDtoSchema.safeParse(body);
    if (!result.success) throw new BadRequestException("Invalid login request.");

    const email = result.data.email.toLowerCase();
    this.checkRate(`login:email:${email}`, 15);
    const session = await this.sessions.login(email, result.data.password);
    this.logger.log("Login mobile concluído com sucesso.");
    return session;
  }

  @Post("refresh")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async refresh(@Body() body: unknown, @Req() request: Request) {
    this.checkRate(`refresh:ip:${this.address(request)}`, 600);
    return this.sessions.refresh(this.readRefreshToken(body));
  }

  @Post("logout")
  @HttpCode(204)
  async logout(@Body() body: unknown, @Req() request: Request) {
    this.checkRate(`logout:ip:${this.address(request)}`, 600);
    await this.sessions.logout(this.readRefreshToken(body));
  }

  private readRefreshToken(body: unknown) {
    const result = refreshBody.safeParse(body);
    if (!result.success) throw new UnauthorizedException("Invalid refresh token.");

    return result.data.refresh_token;
  }

  private address(request: Request) {
    return request.ip ?? request.socket.remoteAddress;
  }

  private checkRate(key: string, limit: number) {
    const now = Date.now();
    if (now >= this.nextReset) {
      this.attempts.clear();
      this.nextReset = now + WINDOW_MS;
    }

    const count = this.attempts.get(key) ?? 0;
    if (count >= limit || (!count && this.attempts.size >= MAX_RATE_ENTRIES)) {
      throw new HttpException("Too many requests.", 429);
    }

    this.attempts.set(key, count + 1);
  }
}
