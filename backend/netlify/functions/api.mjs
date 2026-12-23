import express from 'express';
import serverless from 'serverless-http';
import { optionalAuth, requireAuth } from '../../src/middleware/auth.js';
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getFeed,
  getProfile,
  toggleLike,
  toggleSave,
  updatePost,
} from '../../src/controllers/postsController.js';
import { askAi, suggestCaption } from '../../src/controllers/aiController.js';

const app = express();
app.disable('x-powered-by');
app.set('shared feed', true);
app.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '4mb' }));

const api = express.Router();
api.get('/health', (_req, res) => res.json({ status: 'ok' }));
api.get('/feed', optionalAuth, getFeed);
api.get('/profile', optionalAuth, requireAuth, getProfile);
api.post('/ask-ai', askAi);
api.post('/ai-caption', suggestCaption);

function requirePublicVisibility(req, res, next) {
  if (req.body?.visibility !== undefined && req.body.visibility !== 'Public') {
    return res.status(400).json({ message: 'The shared feed only supports public posts.' });
  }
  next();
}

const posts = express.Router();
posts.use(optionalAuth, requireAuth);
posts.post('/', requirePublicVisibility, createPost);
posts.patch('/:id', requirePublicVisibility, updatePost);
posts.delete('/:id', deletePost);
posts.patch('/:id/like', toggleLike);
posts.patch('/:id/save', toggleSave);
posts.post('/:id/comments', addComment);
posts.delete('/:id/comments/:commentId', deleteComment);
api.use('/posts', posts);

app.use(['/api', '/.netlify/functions/api'], api);
app.use((_req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, _req, res, _next) => {
  const status = error.status === 413 ? 413 : error.status === 400 ? 400 : 500;
  res.status(status).json({ message: status === 413 ? 'Upload is too large.' : 'Request failed.' });
});

export const handler = serverless(app);
