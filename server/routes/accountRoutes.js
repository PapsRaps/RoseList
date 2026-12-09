import express from 'express';
import requireAuth from '../middleware/requireAuth.js';
import { updateDisplayName, updatePreferences, updatePassword, deleteAccount, getAppData, updateAppData } from '../controllers/accountController.js';

const router = express.Router();

router.use(requireAuth);

router.patch('/profile', updateDisplayName);
router.patch('/preferences', updatePreferences);
router.patch('/password', updatePassword);
router.delete('/', deleteAccount);

router.get('/app-data', getAppData);
router.patch('/app-data', updateAppData);

export default router;