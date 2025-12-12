import mongoose from 'mongoose';
import FIR from '../models/FIR.model';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGO_URI || 'mongodb+srv://mario:123@invdash.53tgeg7.mongodb.net/invmanager?retryWrites=true&w=majority&appName=InvDash';

// Create dummy ObjectIds for police stations and users
const dummyPoliceStationId = new mongoose.Types.ObjectId();
const dummyUserId = new mongoose.Types.ObjectId();

const sampleFIRs = [
  {
    firNumber: '001/2025',
    sections: [
      { act: 'BNSS', section: '302', offenseSummary: 'Murder' },
      { act: 'BNSS', section: '201', offenseSummary: 'Concealment' }
    ],
    policeStation: 'PANAJI PS (North District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-01-15T10:30:00'),
    seriousnessDays: 90,
    disposalStatus: 'Registered',
    ioName: 'Inspector Rajesh Kumar',
    ioMobile: '9876543210',
    socVisit: 'Visited',
    fslVisit: 'Yes',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-01-16') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'Yes', date: new Date('2025-01-20') },
    crpiCollected: 'Yes',
    nafisCollected: 'Yes',
    disposal: { status: 'No' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '002/2025',
    sections: [
      { act: 'BNSS', section: '379', offenseSummary: 'Theft' }
    ],
    policeStation: 'MAPUSA PS (North District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-01-20T14:15:00'),
    seriousnessDays: 60,
    disposalStatus: 'Chargesheeted',
    disposalDate: new Date('2025-02-10'),
    ioName: 'Sub-Inspector Priya Sharma',
    ioMobile: '9876543211',
    socVisit: 'Visited',
    fslVisit: 'Not Required',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-01-21') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'Yes', date: new Date('2025-01-25') },
    crpiCollected: 'No',
    nafisCollected: 'No',
    disposal: { status: 'Yes', date: new Date('2025-02-10'), disposalStatus: 'Chargesheeted' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '003/2025',
    sections: [
      { act: 'NDPS Act', section: '8(c)', offenseSummary: 'Drugs' },
      { act: 'NDPS Act', section: '20(b)', offenseSummary: 'Possession' }
    ],
    policeStation: 'MARGAO TOWN PS (South District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-01-25T09:00:00'),
    seriousnessDays: 90,
    disposalStatus: 'Registered',
    ioName: 'Inspector Vikram Singh',
    ioMobile: '9876543212',
    socVisit: 'Not Visited',
    fslVisit: 'Yes',
    esakshayIdCreated: { status: 'NO' },
    esakshayLinked: 'No',
    accusedArrested: { status: 'Yes', date: new Date('2025-01-26') },
    crpiCollected: 'Yes',
    nafisCollected: 'Yes',
    disposal: { status: 'No' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '004/2025',
    sections: [
      { act: 'BNSS', section: '307', offenseSummary: 'Attempt' },
      { act: 'BNSS', section: '326', offenseSummary: 'Grievous' }
    ],
    policeStation: 'VASCO PS (South District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-02-01T16:45:00'),
    seriousnessDays: 90,
    disposalStatus: 'Registered',
    ioName: 'Sub-Inspector Anjali Desai',
    ioMobile: '9876543213',
    socVisit: 'Visited',
    fslVisit: 'Yes',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-02-02') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'After Investigation' },
    crpiCollected: 'Yes',
    nafisCollected: 'Yes',
    disposal: { status: 'No' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '005/2025',
    sections: [
      { act: 'BNSS', section: '420', offenseSummary: 'Cheating' }
    ],
    policeStation: 'PONDA PS (South District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-02-05T11:20:00'),
    seriousnessDays: 60,
    disposalStatus: 'Finalized',
    disposalDate: new Date('2025-02-25'),
    ioName: 'Inspector Ramesh Naik',
    ioMobile: '9876543214',
    socVisit: 'Not Visited',
    fslVisit: 'Not Required',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-02-06') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'Not Required' },
    crpiCollected: 'No',
    nafisCollected: 'No',
    disposal: { status: 'Yes', date: new Date('2025-02-25'), disposalStatus: 'Finalized' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '006/2025',
    sections: [
      { act: 'Arms Act', section: '25', offenseSummary: 'Weapon' },
      { act: 'BNSS', section: '307', offenseSummary: 'Attempt' }
    ],
    policeStation: 'BICHOLIM PS (North District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-02-10T13:30:00'),
    seriousnessDays: 90,
    disposalStatus: 'Chargesheeted',
    disposalDate: new Date('2025-03-01'),
    ioName: 'Sub-Inspector Deepak Patil',
    ioMobile: '9876543215',
    socVisit: 'Visited',
    fslVisit: 'Yes',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-02-11') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'Yes', date: new Date('2025-02-12') },
    crpiCollected: 'Yes',
    nafisCollected: 'Yes',
    disposal: { status: 'Yes', date: new Date('2025-03-01'), disposalStatus: 'Chargesheeted' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '007/2025',
    sections: [
      { act: 'BNSS', section: '376', offenseSummary: 'Rape' }
    ],
    policeStation: 'PERNEM PS (North District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-02-15T08:00:00'),
    seriousnessDays: 90,
    disposalStatus: 'Registered',
    ioName: 'Inspector Sunita Gaonkar',
    ioMobile: '9876543216',
    socVisit: 'Visited',
    fslVisit: 'Yes',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-02-16') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'Yes', date: new Date('2025-02-18') },
    crpiCollected: 'Yes',
    nafisCollected: 'Yes',
    disposal: { status: 'No' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '008/2025',
    sections: [
      { act: 'IT Act', section: '66C', offenseSummary: 'Identity' },
      { act: 'IT Act', section: '66D', offenseSummary: 'Cheating' }
    ],
    policeStation: 'CCPS (Other)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-02-20T15:45:00'),
    seriousnessDays: 90,
    disposalStatus: 'Registered',
    ioName: 'Inspector Ajay Mehta',
    ioMobile: '9876543217',
    socVisit: 'Not Visited',
    fslVisit: 'Not Required',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-02-21') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'After Investigation' },
    crpiCollected: 'No',
    nafisCollected: 'No',
    disposal: { status: 'No' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '009/2025',
    sections: [
      { act: 'BNSS', section: '498A', offenseSummary: 'Cruelty' }
    ],
    policeStation: 'WSPS (Other)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-02-25T10:15:00'),
    seriousnessDays: 60,
    disposalStatus: 'Chargesheeted',
    disposalDate: new Date('2025-03-15'),
    ioName: 'Sub-Inspector Kavita Rane',
    ioMobile: '9876543218',
    socVisit: 'Visited',
    fslVisit: 'Not Required',
    esakshayIdCreated: { status: 'Yes', date: new Date('2025-02-26') },
    esakshayLinked: 'Yes',
    accusedArrested: { status: 'Yes', date: new Date('2025-02-28') },
    crpiCollected: 'No',
    nafisCollected: 'No',
    disposal: { status: 'Yes', date: new Date('2025-03-15'), disposalStatus: 'Chargesheeted' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  },
  {
    firNumber: '010/2025',
    sections: [
      { act: 'BNSS', section: '323', offenseSummary: 'Hurt' },
      { act: 'BNSS', section: '506', offenseSummary: 'Criminal' }
    ],
    policeStation: 'PORVORIM PS (North District)',
    policeStationId: dummyPoliceStationId,
    filingDate: new Date('2025-03-01T12:00:00'),
    seriousnessDays: 60,
    disposalStatus: 'Registered',
    ioName: 'Inspector Manoj Sawant',
    ioMobile: '9876543219',
    socVisit: 'Not Visited',
    fslVisit: 'Not Required',
    esakshayIdCreated: { status: 'NO' },
    esakshayLinked: 'No',
    accusedArrested: { status: 'Not Required' },
    crpiCollected: 'No',
    nafisCollected: 'No',
    disposal: { status: 'No' },
    createdBy: dummyUserId,
    assignedTo: dummyUserId,
    isActive: true
  }
];

async function seedFIRs() {
  try {
    // Connect to MongoDB
    if (!MONGODB_URI) {
      throw new Error('MONGO_URI is not defined');
    }
    
    await mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing FIRs (optional - comment out if you want to keep existing data)
    // await FIR.deleteMany({});
    // console.log('🗑️  Cleared existing FIRs');

    // Insert sample FIRs
    const inserted = await FIR.insertMany(sampleFIRs);
    console.log(`✅ Successfully inserted ${inserted.length} sample FIRs`);

    // Display summary
    console.log('\n📊 Summary:');
    const registered = await FIR.countDocuments({ disposalStatus: 'Registered' });
    const chargesheeted = await FIR.countDocuments({ disposalStatus: 'Chargesheeted' });
    const finalized = await FIR.countDocuments({ disposalStatus: 'Finalized' });
    
    console.log(`   Registered: ${registered}`);
    console.log(`   Chargesheeted: ${chargesheeted}`);
    console.log(`   Finalized: ${finalized}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding FIRs:', error);
    process.exit(1);
  }
}

// Run the seed function
seedFIRs();

