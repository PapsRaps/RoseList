import express from 'express';
import requireAuth from '../middleware/requireAuth.js';
import { createItem, getItems, updateItem, deleteItem, updateItemCompletion, reorderItems } from '../controllers/itemController.js'


const router = express.Router();

router.use(requireAuth);

router.post('/lists/:listId/items', createItem);
router.get('/lists/:listId/items', getItems);
router.patch('/items/:itemId', updateItem);
router.delete('/items/:itemId', deleteItem);
router.patch('/items/:itemId/completion', updateItemCompletion);
router.patch('/lists/:listId/items/reorder', reorderItems);

export default router;