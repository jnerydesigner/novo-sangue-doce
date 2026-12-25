import { MailModule } from "@app/mail/mail.module";
import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { MobileAuthController } from "./mobile-auth.controller";
import { MobileSessionService } from "./mobile-session.service";
import { WebAuthController, GoogleFlowGuard } from "./web-auth.controller";
import { GoogleStrategy } from "./strategies/google.strategy";

@Global()
@Module({
  imports: [
    MailModule,
    PassportModule.register({ session: false }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || "default_secret",
      signOptions: { expiresIn: "1h" },
    }),
  ],
  controllers: [AuthController, MobileAuthController, WebAuthController],
  providers: [AuthService, GoogleStrategy, GoogleFlowGuard, MobileSessionService],
  exports: [AuthService],
})
export class AuthModule {}
