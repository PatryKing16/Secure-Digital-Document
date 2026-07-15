import express from 'express';
import {
  approveDocument,
  createDocument,
  deleteDocument,
  getDocumentById,
  getVersionHistory,
  listDocuments,
  rejectDocument,
  updateDocument,
  uploadNewVersion
} from '../controllers/documentController.js';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', authenticate, listDocuments);
router.get('/:id', authenticate, getDocumentById);
router.post('/', authenticate, upload.single('file'), createDocument);
router.put('/:id', authenticate, updateDocument);
router.delete('/:id', authenticate, deleteDocument);
router.post('/:id/version', authenticate, upload.single('file'), uploadNewVersion);
router.put('/:id/approve', authenticate, approveDocument);
router.put('/:id/reject', authenticate, rejectDocument);
router.get('/:id/versions', authenticate, getVersionHistory);

export default router;
