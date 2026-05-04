import express from 'express';
import multer from 'multer';
import {
  createShipment,
  deleteShipment,
  getShipment,
  listShipments,
  updateShipment,
  uploadShipment,
} from '../controllers/shipmentsController.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', listShipments);
router.post('/', createShipment);
router.post('/upload', upload.single('ediFile'), uploadShipment);
router.get('/:id', getShipment);
router.put('/:id', updateShipment);
router.delete('/:id', deleteShipment);

export default router;
