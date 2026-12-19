import mongoose from 'mongoose';
import { PantryItem } from '../models/PantryItem.js';
import { STATUSES, startOfDay, statusRange } from '../utils/expiry.js';

const SOONEST_LIMIT = 5;

export async function getSummary(owner) {
  // $facet runs several summaries over the same matched items in one round trip.
  const [result] = await PantryItem.aggregate([
    {
      $match: {
        // aggregate() does not cast strings to ObjectId the way find() does.
        owner: new mongoose.Types.ObjectId(owner),
        // Used-up items cannot go to waste, so they are left out.
        quantity: { $gt: 0 },
      },
    },
    {
      $facet: {
        expired: [{ $match: { expiryDate: statusRange('expired') } }, { $count: 'count' }],
        expiring_soon: [
          { $match: { expiryDate: statusRange('expiring_soon') } },
          { $count: 'count' },
        ],
        fresh: [{ $match: { expiryDate: statusRange('fresh') } }, { $count: 'count' }],
        categories: [
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $project: { _id: 0, category: '$_id', count: 1 } },
        ],
        soonest: [
          { $match: { expiryDate: { $gte: startOfDay() } } },
          { $sort: { expiryDate: 1, _id: 1 } },
          { $limit: SOONEST_LIMIT },
        ],
      },
    },
  ]);

  return {
    // $count returns no document at all when nothing matches, hence the fallback to 0.
    statusCounts: Object.fromEntries(
      STATUSES.map((status) => [status, result[status][0]?.count ?? 0])
    ),
    categoryCounts: result.categories,
    // hydrate() turns the raw results back into documents, which adds `id` and `status`.
    soonestExpiring: result.soonest.map((item) => PantryItem.hydrate(item)),
  };
}
