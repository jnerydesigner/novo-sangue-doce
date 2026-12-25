import { createHash, randomBytes, randomUUID } from "node:crypto";
import { AuthPrismaRepository } from "@app/@infra/database/auth/auth-prisma.repository";
import { PrismaService } from "@app/@infra/database/prisma.service";
import { PrismaUsersRepository } from "@app/@infra/database/users/prisma-users.repository";
import { AuthGuard } from "@app/@infra/guard/auth.guard";
import { AuthService } from "@app/auth/auth.service";
import { auth } from "@app/auth/better-auth/better-auth.instance";
import { hashPasswordWithScrypt } from "@app/auth/better-auth/password-hash";
import { MobileSessionService } from "@app/auth/mobile-session.service";
import { WebAuthController } from "@app/auth/web-auth.controller";
import type { MailService } from "@app/mail/mail.service";
import { type ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import type { Response } from "express";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const password = "test-only-password";
const email = `renewal-${randomUUID()}@example.test`;

describe("session renewal (e2e)", () => {
  const prisma = new PrismaService(new ConfigService());
  const users = new PrismaUsersRepository(prisma);
  const codes = new AuthPrismaRepository(prisma);
  const jwt = new JwtService({ secret: randomUUID(), signOptions: { expiresIn: "1h" } });
  const authService = new AuthService(users, codes, {} as MailService, jwt);
  const mobile = new MobileSessionService(prisma, authService, jwt);
  const web = new WebAuthController(authService, prisma);
  const guard = new AuthGuard(jwt, new Reflector(), prisma, authService);

  function authorize(headers: Record<string, string>) {
    const request = { headers };
    const context = {
      getHandler: () => authorize,
      getClass: () => AuthGuard,
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
    return guard.canActivate(context);
  }

  beforeAll(async () => {
    const passwordHash = await hashPasswordWithScrypt(password);
    const id = randomUUID();
    await prisma.user.create({
      data: {
        id,
        email,
        name: "Session renewal test",
        passwordHash,
        accounts: {
          create: {
            id: randomUUID(),
            accountId: id,
            providerId: "credential",
            password: passwordHash,
          },
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  });

  it("rotates tokens, revokes on replay and preserves a second device", async () => {
    const first = await mobile.login(email, password);
    const second = await mobile.login(email, password);
    const rotated = await mobile.refresh(first.refresh_token);
    expect(rotated.refresh_token).not.toBe(first.refresh_token);
    expect(rotated.access_token).not.toBe(first.access_token);

    const stored = await prisma.mobileRefreshToken.findUnique({
      where: { hash: createHash("sha256").update(first.refresh_token).digest("hex") },
    });
    expect(stored?.usedAt).toBeInstanceOf(Date);

    await expect(authorize({ authorization: `Bearer ${rotated.access_token}` })).resolves.toBe(
      true,
    );
    await expect(mobile.refresh(first.refresh_token)).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      authorize({ authorization: `Bearer ${rotated.access_token}` }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(authorize({ authorization: `Bearer ${second.access_token}` })).resolves.toBe(true);

    await mobile.logout(second.refresh_token);
    await expect(mobile.refresh(second.refresh_token)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(
      authorize({ authorization: `Bearer ${second.access_token}` }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("allows only one concurrent rotation and rejects expired credentials", async () => {
    const login = await mobile.login(email, password);
    const results = await Promise.allSettled([
      mobile.refresh(login.refresh_token),
      mobile.refresh(login.refresh_token),
    ]);
    const successful = results.filter((result) => result.status === "fulfilled");
    expect(successful).toHaveLength(1);
    await expect(mobile.refresh(successful[0].value.refresh_token)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    const fresh = await mobile.login(email, password);
    const claims = jwt.decode(fresh.access_token);
    expect(claims.exp - claims.iat).toBe(600);
    await prisma.mobileSession.update({
      where: { id: claims.mobileSessionId },
      data: { expiresAt: new Date(0) },
    });
    await expect(mobile.refresh(fresh.refresh_token)).rejects.toBeInstanceOf(UnauthorizedException);

    const expiredJwt = jwt.sign(
      { sub: claims.sub, mobileSessionId: claims.mobileSessionId },
      { expiresIn: -1 },
    );
    await expect(authorize({ authorization: `Bearer ${expiredJwt}` })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("authenticates, renews and revokes a Better Auth session using only cookies", async () => {
    const origin = process.env.FRONTEND_URL ?? "http://localhost:3010";
    const login = await auth.api.signInEmail({
      body: { email, password, rememberMe: true },
      headers: { origin },
      asResponse: true,
    });
    expect(login.status).toBe(200);
    const cookie = login.headers
      .getSetCookie()
      .map((entry) => entry.split(";", 1)[0])
      .join("; ");
    await expect(authorize({ cookie })).resolves.toBe(true);

    const session = await auth.api.getSession({
      headers: { cookie },
      query: { disableRefresh: true },
    });
    const now = Date.now();
    await prisma.session.update({
      where: { id: session?.session.id },
      data: { expiresAt: new Date(now + 27 * 24 * 60 * 60 * 1000) },
    });
    const renewal = await auth.api.getSession({ headers: { cookie }, asResponse: true });
    expect(renewal.headers.getSetCookie().some((entry) => entry.includes("session_token="))).toBe(
      true,
    );
    const newExpiry = new Date((await renewal.json()).session.expiresAt).getTime();
    expect(newExpiry).toBeGreaterThan(now + 29 * 24 * 60 * 60 * 1000);

    await auth.api.signOut({ headers: { cookie, origin } });
    await expect(authorize({ cookie })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("consumes an email login code once and issues a browser-session cookie", async () => {
    const code = "123456";
    await codes.createEmailCodeHash(
      email,
      createHash("sha256")
        .update(`${code}:${process.env.JWT_SECRET || "default_secret"}`)
        .digest("hex"),
      new Date(Date.now() + 60_000),
    );
    const append = vi.fn();
    const response = { append } as unknown as Response;
    const results = await Promise.allSettled([
      web.verifyEmailCode({ email, code, rememberMe: false }, response),
      web.verifyEmailCode({ email, code, rememberMe: false }, response),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);

    const cookies = append.mock.calls.map(([, entry]) => entry as string);
    const session = cookies.find((entry) => entry.includes("session_token="));
    expect(session).toBeDefined();
    expect(session).not.toContain("Max-Age");
    await expect(
      authorize({ cookie: cookies.map((entry) => entry.split(";", 1)[0]).join("; ") }),
    ).resolves.toBe(true);
  });

  it("exchanges the Google handoff once without sending a JWT to the browser", async () => {
    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    const proof = randomBytes(32).toString("base64url");
    const state = createHash("sha256").update(proof).digest("base64url");
    await prisma.verification.create({
      data: {
        id: `google-handoff:${state}`,
        identifier: "google-handoff",
        value: user.id,
        expiresAt: new Date(Date.now() + 60_000),
      },
    });

    const append = vi.fn();
    const response = { append } as unknown as Response;
    await expect(
      web.completeGoogle({ proof: randomBytes(32).toString("base64url") }, response),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    const result = await web.completeGoogle({ proof }, response);
    expect(result).toEqual({ profile: expect.objectContaining({ sub: user.id }) });
    expect(append.mock.calls.some(([, entry]) => entry.includes("session_token="))).toBe(true);
    await expect(web.completeGoogle({ proof }, response)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
