import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

const SESSION_COOKIE_NAME = 'session_user_id';
const GUEST_COOKIE_NAME = 'session_is_guest';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async register(username: string, email: string, password: string) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email or username already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
      },
    });

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      is_guest: false,
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      is_guest: false,
    };
  }

  async guestLogin() {
    const guestCount = await this.prisma.user.count({
      where: {
        username: {
          startsWith: 'guest_',
        },
      },
    });

    const guestUser = await this.prisma.user.create({
      data: {
        username: `guest_${Date.now()}_${guestCount}`,
        email: `guest_${Date.now()}_${guestCount}@guest.local`,
        passwordHash: await bcrypt.hash(Math.random().toString(36), 10),
      },
    });

    return {
      id: guestUser.id,
      username: guestUser.username,
      is_guest: true,
    };
  }

  async validateUser(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      is_guest: user.username.startsWith('guest_'),
    };
  }

  async deleteGuestUser(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.username.startsWith('guest_')) {
      throw new UnauthorizedException('Invalid guest user');
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { success: true };
  }
}
