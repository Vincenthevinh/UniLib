import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { loansController } from './loans.controller.js';

const router = Router();

// Checkout: supports POST / (when mounted at /api/loans or /api/v1/loans) and POST /checkout
router.post('/', authenticate, authorize('Librarian'), loansController.checkout);
router.post('/checkout', authenticate, authorize('Librarian'), loansController.checkout);

// Return: supports POST /:id/return (RESTful loan return) and POST /return
router.post('/:id/return', authenticate, authorize('Librarian'), loansController.returnBook);
router.post('/return', authenticate, authorize('Librarian'), loansController.returnBook);

// Renew: supports POST /:id/renew
router.post('/:id/renew', authenticate, authorize('Reader', 'Librarian'), loansController.renew);

// Overdue: supports GET /overdue and GET /
router.get('/overdue', authenticate, authorize('Librarian'), loansController.listOverdue);
router.get('/', authenticate, authorize('Librarian'), loansController.listOverdue);

export default router;
