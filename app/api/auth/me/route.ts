import { NextRequest, NextResponse } from 'next/server';
import { protectRoute } from '@/lib/auth';

/**
 * GET /api/auth/me
 * Get current user (alias for profile)
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await protectRoute(request);
    if (authResult instanceof NextResponse) return authResult;
    const { user } = authResult;

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        police_station: user.police_station,
        subdivision_stations: user.subdivision_stations
      }
    });
  } catch (error: any) {
    console.error('Profile error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error while fetching profile' },
      { status: 500 }
    );
  }
}

