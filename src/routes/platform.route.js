import express from 'express';
import { getPlatforms, createPlatform, deletePlatform } from '../controllers/platform.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken); // Aplikasikan middleware ke seluruh rute di bawahnya

router.get('/', getPlatforms);
router.post('/', createPlatform);
router.delete('/:id', deletePlatform);

export default router;