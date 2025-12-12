import mongoose, { Schema, Document, Model } from 'mongoose';

// Section schema with offense summary
export interface ISection {
  act: string;
  section: string;
  offenseSummary: string; // 1 word offense summary
}

// ESakshay ID Created schema
export interface IESakshayIdCreated {
  status: 'Yes' | 'NO';
  date?: Date;
}

// Accused Arrested schema
export interface IAccusedArrested {
  status: 'Yes' | 'After Investigation' | 'Not Required';
  date?: Date;
}

// Disposal schema
export interface IDisposal {
  status: 'Yes' | 'No';
  date?: Date;
  disposalStatus?: 'Registered' | 'Chargesheeted' | 'Finalized';
}

// FIR Document interface
export interface IFIR extends Document {
  firNumber: string;
  sections: ISection[];
  policeStation: string;
  policeStationId: mongoose.Types.ObjectId;
  filingDate: Date;
  seriousnessDays: 60 | 90; // Removed 180
  disposalStatus: 'Registered' | 'Chargesheeted' | 'Finalized';
  disposalDate?: Date;
  disposalDueDate?: Date;

  // New fields
  ioName: string;
  ioMobile: string;
  socVisit: 'Visited' | 'Not Visited';
  fslVisit: 'Yes' | 'No' | 'Not Required';
  esakshayIdCreated: IESakshayIdCreated;
  esakshayLinked: 'Yes' | 'No';
  accusedArrested: IAccusedArrested;
  crpiCollected: 'Yes' | 'No';
  nafisCollected: 'Yes' | 'No';
  disposal: IDisposal;

  // Existing fields
  createdBy?: mongoose.Types.ObjectId | null;
  assignedTo?: mongoose.Types.ObjectId | null;
  remarks: Array<{
    remark: string;
    addedBy: mongoose.Types.ObjectId;
    addedAt: Date;
  }>;
  isActive: boolean;

  // Virtuals
  daysRemaining?: number;
  disposalUrgencyStatus?: string;
  urgencyStatusColor?: string;
  disposalStatusColor?: string;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

// FIR Schema
const firSchema = new Schema<IFIR>({
  firNumber: {
    type: String,
    required: [true, 'FIR Number is required'],
    unique: true,
    trim: true,
    uppercase: true,
    match: [/^[A-Z0-9\/\-]+$/, 'FIR Number can only contain letters, numbers, slashes, and hyphens']
  },
  sections: [{
    act: {
      type: String,
      required: [true, 'Act is required'],
      trim: true,
      uppercase: true
    },
    section: {
      type: String,
      required: [true, 'Section is required'],
      trim: true
    },
    offenseSummary: {
      type: String,
      required: [true, 'Offense Summary is required'],
      trim: true,
      maxlength: [50, 'Offense Summary cannot exceed 50 characters']
    }
  }],
  policeStation: {
    type: String,
    required: [true, 'Police Station is required'],
    trim: true
  },
  policeStationId: {
    type: Schema.Types.ObjectId,
    ref: 'PoliceStation',
    required: false,
    default: null
  },
  filingDate: {
    type: Date,
    required: [true, 'Filing Date is required'],
    validate: {
      validator: function (date: Date) {
        return date <= new Date();
      },
      message: 'Filing date cannot be in the future'
    }
  },
  seriousnessDays: {
    type: Number,
    required: [true, 'Seriousness Days is required'],
    enum: [60, 90], // Removed 180
    default: 90
  },
  disposalStatus: {
    type: String,
    enum: ['Registered', 'Chargesheeted', 'Finalized'],
    default: 'Registered'
  },
  disposalDate: {
    type: Date,
    default: null
  },
  disposalDueDate: {
    type: Date,
    default: null
  },

  // New fields
  ioName: {
    type: String,
    required: [true, 'IO Name is required'],
    trim: true
  },
  ioMobile: {
    type: String,
    required: [true, 'IO Mobile is required'],
    trim: true,
    match: [/^\d{10}$/, 'Mobile number must be exactly 10 digits']
  },
  socVisit: {
    type: String,
    enum: ['Visited', 'Not Visited'],
    default: 'Not Visited'
  },
  fslVisit: {
    type: String,
    enum: ['Yes', 'No', 'Not Required'],
    default: 'Not Required'
  },
  esakshayIdCreated: {
    status: {
      type: String,
      enum: ['Yes', 'NO'],
      default: 'NO'
    },
    date: {
      type: Date,
      default: null
    }
  },
  esakshayLinked: {
    type: String,
    enum: ['Yes', 'No'],
    default: 'No'
  },
  accusedArrested: {
    status: {
      type: String,
      enum: ['Yes', 'After Investigation', 'Not Required'],
      default: 'Not Required'
    },
    date: {
      type: Date,
      default: null
    }
  },
  crpiCollected: {
    type: String,
    enum: ['Yes', 'No'],
    default: 'No'
  },
  nafisCollected: {
    type: String,
    enum: ['Yes', 'No'],
    default: 'No'
  },
  disposal: {
    status: {
      type: String,
      enum: ['Yes', 'No'],
      default: 'No'
    },
    date: {
      type: Date,
      default: null
    },
    disposalStatus: {
      type: String,
      enum: ['Registered', 'Chargesheeted', 'Finalized'],
      default: null
    }
  },

  // Existing fields (optional since auth removed)
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  },
  remarks: [{
    remark: {
      type: String,
      required: [true, 'Remark is required'],
      trim: true,
      maxlength: [500, 'Remark cannot exceed 500 characters']
    },
    addedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Added By is required']
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
firSchema.index({ policeStation: 1 });
firSchema.index({ policeStationId: 1 });
firSchema.index({ filingDate: 1 });
firSchema.index({ disposalStatus: 1 });
firSchema.index({ disposalDueDate: 1 });
firSchema.index({ createdBy: 1 });
firSchema.index({ assignedTo: 1 });
firSchema.index({ isActive: 1 });

// Compound indexes
firSchema.index({ policeStation: 1, disposalStatus: 1 });
firSchema.index({ filingDate: 1, disposalStatus: 1 });
firSchema.index({ disposalDueDate: 1, disposalStatus: 1 });

// Virtual for days remaining
firSchema.virtual('daysRemaining').get(function () {
  if (!this.disposalDueDate) return null;
  const today = new Date();
  const diffTime = this.disposalDueDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for disposal urgency status
firSchema.virtual('disposalUrgencyStatus').get(function () {
  const days = this.daysRemaining;
  if (days === null || days === undefined) return 'Unknown';

  if (days > 15) return 'Safe';
  if (days >= 10) return 'Yellow';
  if (days >= 5) return 'Orange';
  if (days > 0) return 'Red';
  return 'Exceeded';
});

// Virtual for urgency status color
firSchema.virtual('urgencyStatusColor').get(function () {
  const colors: Record<string, string> = {
    'Safe': 'green',
    'Yellow': 'yellow',
    'Orange': 'orange',
    'Red': 'red',
    'Exceeded': 'darkred',
    'Unknown': 'gray'
  };
  return colors[this.disposalUrgencyStatus || 'Unknown'] || 'gray';
});

// Virtual for disposal status color
firSchema.virtual('disposalStatusColor').get(function () {
  const colors: Record<string, string> = {
    'Registered': 'blue',
    'Chargesheeted': 'green',
    'Finalized': 'purple'
  };
  return colors[this.disposalStatus] || 'gray';
});

// Pre-save middleware to calculate disposalDueDate
firSchema.pre('save', function (next) {
  if (this.isNew && this.filingDate && !this.disposalDueDate) {
    const dueDate = new Date(this.filingDate);
    dueDate.setDate(dueDate.getDate() + this.seriousnessDays);
    this.disposalDueDate = dueDate;
  }
  next();
});

// Pre-save middleware to validate disposal date
firSchema.pre('save', function (next) {
  if (this.disposalDate && this.disposalDate < this.filingDate) {
    return next(new Error('Disposal date cannot be before filing date'));
  }
  if (this.disposal.date && this.disposal.date < this.filingDate) {
    return next(new Error('Disposal date cannot be before filing date'));
  }
  next();
});

// Export model
const FIR: Model<IFIR> = mongoose.models.FIR || mongoose.model<IFIR>('FIR', firSchema);

export default FIR;

