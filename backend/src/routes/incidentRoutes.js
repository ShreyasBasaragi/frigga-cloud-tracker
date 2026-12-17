import { Router } from 'express';
import {
  listIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
} from '../controllers/incidentController.js';

const router = Router();

router.route('/').get(listIncidents).post(createIncident);
router.route('/:id').patch(updateIncident).delete(deleteIncident);

export default router;
