import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import User from '@/models/User.model';
import connectDB from './db';

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

export interface AuthUser {
  _id: string;
  username: string;
  role: 'admin' | 'ps' | 'sdpo';
  police_station?: string;
  subdivision_stations?: string[];
}

/**
 * Generate JWT token
 */
export function generateToken(userId: string): string {
  return jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRE as any,
  });
}

/**
 * Get user from JWT token
 */
export async function getUserFromToken(token: string): Promise<AuthUser | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    await connectDB();
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return null;
    return user.toObject() as unknown as AuthUser;
  } catch (error) {
    return null;
  }
}

/**
 * Middleware to protect API routes
 */
export async function protectRoute(
  request: NextRequest
): Promise<{ user: AuthUser } | NextResponse> {
  const authHeader = request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { success: false, message: 'Access denied. No token provided.' },
      { status: 401 }
    );
  }

  const token = authHeader.split(' ')[1];
  const user = await getUserFromToken(token);

  if (!user) {
    return NextResponse.json(
      { success: false, message: 'Invalid token' },
      { status: 401 }
    );
  }

  return { user };
}

/**
 * Check if user has required role(s)
 */
export function hasRole(user: AuthUser, roles: string[]): boolean {
  return roles.includes(user.role);
}

