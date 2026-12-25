import { type AuthenticatedRequest, AuthGuard } from "@app/@infra/guard/auth.guard";
import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Request,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { Public } from "./decorators/public.decorator";
import type { LoginDto } from "./dto/login.dto";
import type { RequestEmailLoginCodeDto } from "./dto/request-email-login-code.dto";
import type { SetPasswordDto } from "./dto/set-password.dto";
import type { UpdateProfileDto } from "./dto/update-profile.dto";
import type { VerifyEmailLoginCodeDto } from "./dto/verify-email-login-code.dto";
import type { JwtPayload } from "./types/jwt-payload.type";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @Public()
  async login(@Body() loginDto: LoginDto) {
    const session = await this.authService.validateUser(loginDto.email, loginDto.password);

    if (!session) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    return session;
  }

  @Post("email-code/request")
  @Public()
  requestEmailLoginCode(@Body() requestEmailLoginCodeDto: RequestEmailLoginCodeDto) {
    return this.authService.requestEmailLoginCode(requestEmailLoginCodeDto);
  }

  @Post("email-code/verify")
  @Public()
  verifyEmailLoginCode(@Body() verifyEmailLoginCodeDto: VerifyEmailLoginCodeDto) {
    return this.authService.verifyEmailLoginCode(verifyEmailLoginCodeDto);
  }

  @UseGuards(AuthGuard)
  @Get("profile")
  getProfile(@Request() req: AuthenticatedRequest): Promise<JwtPayload> {
    if (!req.user) {
      throw new UnauthorizedException();
    }

    return this.authService.getProfile(req.user);
  }

  @UseGuards(AuthGuard)
  @Patch("profile")
  updateProfile(@Request() req: AuthenticatedRequest, @Body() updateProfileDto: UpdateProfileDto) {
    if (!req.user) {
      throw new UnauthorizedException();
    }

    return this.authService.updateProfile(req.user, updateProfileDto);
  }

  @UseGuards(AuthGuard)
  @Patch("password")
  setInitialPassword(@Request() req: AuthenticatedRequest, @Body() setPasswordDto: SetPasswordDto) {
    if (!req.user) {
      throw new UnauthorizedException();
    }

    return this.authService.setInitialPassword(req.user, setPasswordDto);
  }

  @UseGuards(AuthGuard)
  @Post("password")
  changePassword(@Request() req: AuthenticatedRequest, @Body() setPasswordDto: SetPasswordDto) {
    if (!req.user) {
      throw new UnauthorizedException();
    }

    return this.authService.changePassword(req.user, setPasswordDto);
  }
}
