import express from 'express';
import { getPincodeInfo } from '../controllers/geoController.js';

const router = express.Router();

// GET /api/geo/pincode/:pincode - Get state and city for a pincode
router.get("/pincode/:pincode", getPincodeInfo);

export default router;
