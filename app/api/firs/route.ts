import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import FIR from '@/models/FIR.model';
import mongoose from 'mongoose';

/**
 * GET /api/firs
 * Get all FIRs
 */
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Build query
    const query: any = { isActive: true };

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const urgency = searchParams.get('urgency');
    const policeStation = searchParams.get('policeStation');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '100');
    const sortBy = searchParams.get('sortBy') || 'filingDate';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Add urgency filter if provided
    if (urgency && urgency !== 'all') {
      const today = new Date();
      const urgencyQueries: Record<string, any> = {
        'safe': { disposalDueDate: { $gt: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000) } },
        'yellow': {
          disposalDueDate: {
            $gt: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000),
            $lte: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000)
          }
        },
        'orange': {
          disposalDueDate: {
            $gt: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000),
            $lte: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000)
          }
        },
        'red': {
          disposalDueDate: {
            $gt: today,
            $lte: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000)
          }
        },
        'exceeded': { disposalDueDate: { $lt: today } }
      };
      if (urgencyQueries[urgency]) {
        Object.assign(query, urgencyQueries[urgency]);
      }
    }

    // Add police station filter if provided
    if (policeStation && policeStation !== 'all') {
      query.policeStation = policeStation;
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const skip = (page - 1) * limit;
    const firs = await FIR.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();

    // Calculate daysRemaining for each FIR
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firsWithDaysRemaining = firs.map((fir: any) => {
      if (fir.filingDate && fir.seriousnessDays) {
        const filingDate = new Date(fir.filingDate);
        filingDate.setHours(0, 0, 0, 0);
        const dueDate = new Date(filingDate);
        dueDate.setDate(dueDate.getDate() + fir.seriousnessDays);
        const diffTime = dueDate.getTime() - today.getTime();
        fir.daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      } else {
        fir.daysRemaining = null;
      }
      return fir;
    });

    const total = await FIR.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: firsWithDaysRemaining,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error('Error fetching FIRs:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch FIRs' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/firs
 * Create new FIR
 */
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      firNumber,
      sections,
      policeStation,
      policeStationId,
      filingDate,
      seriousnessDays,
      ioName,
      ioMobile,
      socVisit,
      fslVisit,
      esakshayIdCreated,
      esakshayLinked,
      accusedArrested,
      crpiCollected,
      nafisCollected,
      disposal
    } = body;

    // Validate required fields
    if (!firNumber || !sections || !policeStation || !filingDate || !ioName || !ioMobile) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if FIR number already exists
    const existingFIR = await FIR.findOne({ firNumber: firNumber.toUpperCase() });
    if (existingFIR) {
      return NextResponse.json(
        { success: false, message: 'FIR Number already exists' },
        { status: 400 }
      );
    }

    // Create FIR
    // Generate a dummy policeStationId if not provided (since there's no PoliceStation model)
    const stationId = policeStationId || new mongoose.Types.ObjectId();
    
    const fir = await FIR.create({
      firNumber: firNumber.toUpperCase(),
      sections,
      policeStation,
      policeStationId: stationId,
      filingDate: new Date(filingDate),
      seriousnessDays: seriousnessDays || 90,
      ioName,
      ioMobile,
      socVisit: socVisit || 'Not Visited',
      fslVisit: fslVisit || 'Not Required',
      esakshayIdCreated: esakshayIdCreated || { status: 'NO' },
      esakshayLinked: esakshayLinked || 'No',
      accusedArrested: accusedArrested || { status: 'Not Required' },
      crpiCollected: crpiCollected || 'No',
      nafisCollected: nafisCollected || 'No',
      disposal: disposal || { status: 'No' }
    });

    const populatedFIR = await FIR.findById(fir._id).lean();

    return NextResponse.json({
      success: true,
      data: populatedFIR
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating FIR:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create FIR' },
      { status: 500 }
    );
  }
}

