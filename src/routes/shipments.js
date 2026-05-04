import express from 'express';
import {
  createShipment,
  deleteShipment,
  getShipment,
  listShipments,
  updateShipment,
} from '../controllers/shipmentsController.js';

const router = express.Router();

router.get('/', listShipments);
router.post('/', createShipment);
router.get('/:id', getShipment);
router.put('/:id', updateShipment);
router.delete('/:id', deleteShipment);

export default router;
