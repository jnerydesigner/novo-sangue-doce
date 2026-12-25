import { createHash, randomBytes, randomUUID } from "node:crypto";
import { PrismaService } from "@app/@infra/database/prisma.service";
import { UserEntity } from "@app/users/entities/user.entity";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Prisma } from "@prisma/client";
import { AuthService } from "./auth.service";
import type { JwtPayload } from "./types/jwt-payload.type";

const ACCESS_TOKEN_SECONDS = 600;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function hash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

@Injectable()
export class MobileSessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.auth.authenticatePassword(email, password);

    if (!user) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    const profile = this.auth.createJwtPayload(user);
    const refreshToken = randomBytes(32).toString("base64url");

    return this.prisma.$transaction(async (tx) => {
      await tx.mobileSession.deleteMany({
        where: { userId: profile.sub, expiresAt: { lte: new Date() } },
      });
      const session = await tx.mobileSession.create({
        data: {
          userId: profile.sub,
          expiresAt: new Date(Date.now() + SESSION_TTL_MS),
          tokens: { create: { hash: hash(refreshToken) } },
        },
      });

      return this.issue(profile, session.id, refreshToken);
    });
  }

  async refresh(refreshToken: string) {
    const tokenHash = hash(refreshToken);
    const result = await this.prisma.$transaction(async (tx) => {
      const token = await this.lockTokenSession(tx, tokenHash);
      const now = new Date();

      if (!token || token.session.revokedAt || token.session.expiresAt <= now) {
        return null;
      }

      if (token.usedAt) {
        await tx.mobileSession.update({
          where: { id: token.sessionId },
          data: { revokedAt: now },
        });
        return null;
      }

      const user = await tx.user.findUnique({ where: { id: token.session.userId } });
      if (!user) return null;

      const successor = randomBytes(32).toString("base64url");
      await tx.mobileRefreshToken.update({ where: { hash: tokenHash }, data: { usedAt: now } });
      await tx.mobileRefreshToken.create({
        data: { hash: hash(successor), sessionId: token.sessionId },
      });

      return this.issue(
        this.auth.createJwtPayload(UserEntity.fromPersistence(user)),
        token.sessionId,
        successor,
      );
    });

    // Throw after commit so that a replay cannot roll back session revocation.
    if (!result) throw new UnauthorizedException("Invalid refresh token.");

    return result;
  }

  async logout(refreshToken: string) {
    const token = await this.prisma.mobileRefreshToken.findUnique({
      where: { hash: hash(refreshToken) },
      select: { sessionId: true },
    });

    if (token) {
      await this.prisma.mobileSession.updateMany({
        where: { id: token.sessionId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  private async lockTokenSession(tx: Prisma.TransactionClient, tokenHash: string) {
    // Serialize rotation, replay and logout on the device session row.
    await tx.$queryRaw`
      SELECT s.id FROM mobile_sessions s
      JOIN mobile_refresh_tokens t ON t.session_id = s.id
      WHERE t.hash = ${tokenHash}
      FOR UPDATE OF s
    `;
    return tx.mobileRefreshToken.findUnique({
      where: { hash: tokenHash },
      include: { session: true },
    });
  }

  private async issue(profile: JwtPayload, mobileSessionId: string, refreshToken: string) {
    return {
      access_token: await this.jwt.signAsync(
        { ...profile, mobileSessionId },
        { expiresIn: ACCESS_TOKEN_SECONDS, jwtid: randomUUID() },
      ),
      refresh_token: refreshToken,
      expires_in: ACCESS_TOKEN_SECONDS,
    };
  }
}
