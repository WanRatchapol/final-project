import mongoose from 'mongoose';

/**
 * Expense (Bill) Schema
 *
 * Function 4.1: Mongoose Schema + Validation
 * Function 4.2: Soft Delete
 * Function 4.3: Atomic cross-collection operations handled in controller
 * Function 4.4: Array fields (splits, tags) queryable with $all
 * Function 4.5: Virtuals (totalPaid, netBalance per member)
 */

/**
 * Sub-schema: How the expense is split among members.
 * Each entry records a participant's share.
 */
const splitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    share: {
      type: Number,
      required: true,
      min: [0, 'Share cannot be negative'],
    },
    // Percentage or exact amount — controlled by splitType
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    settled: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: [true, 'Trip reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Expense title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: 'THB',
    },
    // Amount converted to trip's base currency for aggregation
    amountInBaseCurrency: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: ['food', 'transport', 'accommodation', 'activity', 'shopping', 'other'],
      default: 'other',
    },
    // Who paid for this expense
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Paid by is required'],
    },
    // How the expense is split (Function 4.4: array field)
    splits: {
      type: [splitSchema],
      validate: {
        validator: function (splits) {
          return splits && splits.length > 0;
        },
        message: 'At least one split entry is required',
      },
    },
    splitType: {
      type: String,
      enum: ['equal', 'exact', 'percentage'],
      default: 'equal',
    },
    // Tags support $all query (Function 4.4)
    tags: {
      type: [String],
      default: [],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      default: '',
    },
    receiptUrl: {
      type: String,
      default: '',
    },
    // Soft Delete (Function 4.2)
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
 * Function 4.5: Virtual field — who owes how much to the payer.
 * Calculates net balance for display without persisting redundant data.
 */
expenseSchema.virtual('owedAmounts').get(function () {
  if (!this.splits || !this.paidBy) return [];
  return this.splits
    .filter((s) => s.user.toString() !== this.paidBy.toString())
    .map((s) => ({
      user: s.user,
      owes: s.share,
      settled: s.settled,
    }));
});

/**
 * Function 4.2: Soft-delete query filter.
 */
expenseSchema.pre(/^find/, function (next) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: { $ne: true } });
  }
  next();
});

/**
 * Instance method: Soft delete this expense. (Function 4.2)
 */
expenseSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

/**
 * Indexes for efficient aggregation and array queries.
 */
expenseSchema.index({ trip: 1, date: -1 });
expenseSchema.index({ paidBy: 1 });
expenseSchema.index({ tags: 1 }); // supports $all queries (Function 4.4)
expenseSchema.index({ 'splits.user': 1 });

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
