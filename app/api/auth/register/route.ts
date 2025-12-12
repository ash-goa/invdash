import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User.model';
import { generateToken } from '@/lib/auth';

/**
 * POST /api/auth/register
 * Register a new user
 */
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { username, password, role, police_station, subdivision_stations } = body;

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'User already exists with this username' },
        { status: 400 }
      );
    }

    // Validate required fields based on role
    if (role === 'ps' && !police_station) {
      return NextResponse.json(
        { success: false, message: 'Police station is required for PS role' },
        { status: 400 }
      );
    }

    if (role === 'sdpo' && (!subdivision_stations || subdivision_stations.length === 0)) {
      return NextResponse.json(
        { success: false, message: 'At least one subdivision station is required for SDPO role' },
        { status: 400 }
      );
    }

    // Create user
    const user = await User.create({
      username,
      password,
      role,
      police_station: role === 'ps' ? police_station.toUpperCase() : undefined,
      subdivision_stations: role === 'sdpo' ? subdivision_stations.map((s: string) => s.toUpperCase()) : undefined
    });

    // Generate token
    const token = generateToken(user._id.toString());

    return NextResponse.json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        police_station: user.police_station,
        subdivision_stations: user.subdivision_stations,
        createdAt: user.createdAt
      }
    }, { status: 201 });
  } catch (error: any) {
    console.error('Registration error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json(
        { success: false, message: 'Validation Error', errors: messages },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: error.message || 'Server error during registration' },
      { status: 500 }
    );
  }
}

