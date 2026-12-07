import express from 'express';
import requireAuth from '../middleware/requireAuth.js';
import { createList, getLists, getList, updateList, deleteList } from '../controllers/listController.js';

const router = express.Router();

router.use(requireAuth);

router.post('/', createList);
router.get('/', getLists);
router.get('/:listId', getList);
router.patch('/:listId', updateList);
router.delete('/:listId', deleteList);

export default router;