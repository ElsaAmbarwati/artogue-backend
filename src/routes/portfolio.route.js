import express from 'express';
import { createPortfolio, updatePortfolioBalance, deletePortfolio } from '../controllers/portfolio.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.post('/', createPortfolio);
router.patch('/:id/balance', updatePortfolioBalance); // Pake PATCH karena cuma update 1 kolom
router.delete('/:id', deletePortfolio);

export default router;