import mongoose from 'mongoose';

/**
 * Trip Schema
 *
 * Function 4.1: Mongoose Schema + Validation
 * Function 4.2: Soft Delete (isDeleted + deletedAt)
 * Function 4.5: Virtuals (memberCount, totalExpenses)
 */
const tripSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Trip name is required'],
      trim: true,
      minlength: [3, 'Trip name must be at least 3 characters'],
      maxlength: [100, 'Trip name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (val) {
          return val >= this.startDate;
        },
        message: 'End date must be on or after start date',
      },
    },
    baseCurrency: {
      type: String,
      default: 'THB',
      uppercase: true,
      trim: true,
    },
    coverImage: {
      type: String,
      default: '',
    },
    // Trip creator — only they can delete the trip (RBAC, Function 5.4)
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // All trip members including owner
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    // Tags for Array Query demo (Function 4.4)
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'completed'],
      default: 'planning',
    },
    // Soft Delete fields (Function 4.2)
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
    deletedAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Function 4.5: Virtual field — number of members.
 */
tripSchema.virtual('memberCount').get(function () {
  return this.members ? this.members.length : 0;
});

/**
 * Function 4.5: Virtual field — trip duration in days.
 */
tripSchema.virtual('durationDays').get(function () {
  if (!this.startDate || !this.endDate) return 0;
  const diff = this.endDate.getTime() - this.startDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

/**
 * Function 4.2: Soft-delete query helper.
 * Auto-filters out deleted trips unless explicitly overridden.
 */
tripSchema.pre(/^find/, function (next) {
  // Only apply if not already filtering by isDeleted
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: { $ne: true } });
  }
  next();
});

/**
 * Instance method: Soft delete the trip. (Function 4.2)
 */
tripSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

/**
 * Index for faster queries by owner and status.
 */
tripSchema.index({ owner: 1, status: 1 });
tripSchema.index({ members: 1 });
tripSchema.index({ tags: 1 }); // supports $all queries (Function 4.4)

const Trip = mongoose.model('Trip', tripSchema);
export default Trip;
