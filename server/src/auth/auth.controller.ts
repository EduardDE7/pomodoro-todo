import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import * as express from 'express';
import { AuthService } from './auth.service';

const SESSION_COOKIE_NAME = 'session_user_id';
const GUEST_COOKIE_NAME = 'session_is_guest';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('check')
  async checkSession(@Req() req: express.Request) {
    const userId = req.cookies?.[SESSION_COOKIE_NAME];
    if (!userId) {
      throw new UnauthorizedException('No session found');
    }

    const user = await this.authService.validateUser(Number(userId));
    if (!user) {
      throw new UnauthorizedException('Invalid session');
    }

    return user;
  }

  @Post('guest-login')
  async guestLogin(@Res({ passthrough: true }) res: express.Response) {
    const user = await this.authService.guestLogin();

    res.cookie(SESSION_COOKIE_NAME, user.id, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.cookie(GUEST_COOKIE_NAME, 'true', {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return user;
  }

  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.authService.login(body.email, body.password);

    res.cookie(SESSION_COOKIE_NAME, user.id, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie(GUEST_COOKIE_NAME, 'false', {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return user;
  }

  @Post('register')
  async register(
    @Body() body: { username: string; email: string; password: string },
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.authService.register(
      body.username,
      body.email,
      body.password,
    );

    res.cookie(SESSION_COOKIE_NAME, user.id, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie(GUEST_COOKIE_NAME, 'false', {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return user;
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: express.Response) {
    res.clearCookie(SESSION_COOKIE_NAME);
    res.clearCookie(GUEST_COOKIE_NAME);
    return { status: 'success' };
  }

  @Post('delete-guest')
  async deleteGuest(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const userId = req.cookies?.[SESSION_COOKIE_NAME];
    if (userId) {
      await this.authService.deleteGuestUser(Number(userId));
    }

    res.clearCookie(SESSION_COOKIE_NAME);
    res.clearCookie(GUEST_COOKIE_NAME);
    return { status: 'success' };
  }
}
