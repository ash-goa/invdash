import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import FIR from '@/models/FIR.model';
import mongoose from 'mongoose';

/**
 * GET /api/firs/:id
 * Get single FIR
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    await connectDB();

    const { id } = await Promise.resolve(params);
    const fir = await FIR.findById(id).lean();

    if (!fir) {
      return NextResponse.json(
        { success: false, message: 'FIR not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: fir
    });
  } catch (error: any) {
    console.error('Error fetching FIR:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch FIR' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/firs/:id
 * Update FIR
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    await connectDB();

    const { id } = await Promise.resolve(params);
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid FIR ID format' },
        { status: 400 }
      );
    }

    const fir = await FIR.findById(id);
    if (!fir) {
      return NextResponse.json(
        { success: false, message: 'FIR not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      firNumber,
      sections,
      policeStation,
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

    // Update fields
    if (firNumber) fir.firNumber = firNumber.toUpperCase();
    if (sections) fir.sections = sections;
    if (policeStation) fir.policeStation = policeStation;
    if (filingDate) fir.filingDate = new Date(filingDate);
    if (seriousnessDays) fir.seriousnessDays = seriousnessDays;
    if (ioName) fir.ioName = ioName;
    if (ioMobile) fir.ioMobile = ioMobile;
    if (socVisit) fir.socVisit = socVisit;
    if (fslVisit) fir.fslVisit = fslVisit;
    if (esakshayIdCreated) fir.esakshayIdCreated = esakshayIdCreated;
    if (esakshayLinked) fir.esakshayLinked = esakshayLinked;
    if (accusedArrested) fir.accusedArrested = accusedArrested;
    if (crpiCollected) fir.crpiCollected = crpiCollected;
    if (nafisCollected) fir.nafisCollected = nafisCollected;
    if (disposal) {
      fir.disposal = disposal;
      // Update disposal status and date if disposal is Yes
      if (disposal.status === 'Yes' && disposal.date && disposal.disposalStatus) {
        fir.disposalDate = new Date(disposal.date);
        fir.disposalStatus = disposal.disposalStatus;
      }
    }

    await fir.save();

    const updatedFIR = await FIR.findById(fir._id).lean();

    return NextResponse.json({
      success: true,
      data: updatedFIR
    });
  } catch (error: any) {
    console.error('Error updating FIR:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update FIR' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/firs/:id
 * Delete FIR
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    await connectDB();

    const { id } = await Promise.resolve(params);
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid FIR ID format' },
        { status: 400 }
      );
    }

    const fir = await FIR.findById(id);
    if (!fir) {
      return NextResponse.json(
        { success: false, message: 'FIR not found' },
        { status: 404 }
      );
    }

    // Soft delete
    fir.isActive = false;
    await fir.save();

    return NextResponse.json({
      success: true,
      message: 'FIR deleted successfully'
    });
  } catch (error: any) {
    console.error('Error deleting FIR:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete FIR' },
      { status: 500 }
    );
  }
}

