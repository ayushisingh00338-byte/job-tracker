import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

const resumeSubSchema = new mongoose.Schema(
  {
    fileName: { type: String, trim: true },
    fileUrl: { type: String, trim: true },
    uploadedAt: { type: Date },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name must not exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [160, 'Role title must not exceed 160 characters'],
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
      index: true,
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'Remote',
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location must not exceed 120 characters'],
    },
    salaryRange: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Salary range must not exceed 80 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Job URL must not exceed 500 characters'],
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    tags: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
      maxlength: [15000, 'Notes must not exceed 15,000 characters'],
    },
    resume: {
      type: resumeSubSchema,
      default: undefined,
    },
    position: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

applicationSchema.index({ userId: 1, status: 1, position: 1 });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
