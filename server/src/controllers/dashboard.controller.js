import * as dashboardService from '../services/dashboard.service.js';

export async function summary(req, res) {
  const data = await dashboardService.getSummary(req.userId);
  res.json({ success: true, data });
}
