import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UnauthorizedException,
} from '@nestjs/common';

@Controller('auth')
export class AuthController {
  @Get('check')
  checkSession() {
    // Return a mock user for now, or throw UnauthorizedException to test login screen
    // throw new UnauthorizedException('Please log in');
    return {
      status: 'success',
      user: { id: 1, is_guest: true, username: 'guest' },
    };
  }

  @Post('guest-login')
  guestLogin() {
    return {
      status: 'success',
      user: { id: 1, is_guest: true, username: 'guest' },
    };
  }

  @Post('login')
  login(@Body() body: any) {
    return {
      status: 'success',
      user: { id: 1, is_guest: false, username: body.username || 'user' },
    };
  }

  @Post('register')
  register(@Body() body: any) {
    return {
      status: 'success',
      user: { id: 1, is_guest: false, username: body.username || 'user' },
    };
  }

  @Post('logout')
  logout() {
    return { status: 'success' };
  }

  @Post('delete-guest')
  deleteGuest() {
    return { status: 'success' };
  }
}
