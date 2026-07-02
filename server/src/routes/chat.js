import { Router } from 'express';
import mongoose from 'mongoose';
import { body, param, validationResult } from 'express-validator';
import { ChatMessage } from '../models/ChatMessage.js';
import { User } from '../models/User.js';
import { authRequired, loadUser } from '../middleware/auth.js';

export const chatRouter = Router();
chatRouter.use(authRequired, loadUser);

chatRouter.get('/with/:userId', param('userId').isMongoId(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const other = new mongoose.Types.ObjectId(req.params.userId);
  const me = req.user._id;
  const items = await ChatMessage.find({
    $or: [
      { fromUserId: me, toUserId: other },
      { fromUserId: other, toUserId: me },
    ],
  })
    .sort({ createdAt: 1 })
    .limit(200)
    .populate('fromUserId', 'name')
    .populate('toUserId', 'name');

  res.json({ items });
});

chatRouter.post(
  '/',
  body('toUserId').isMongoId(),
  body('body').trim().notEmpty().isLength({ max: 2000 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const toUser = await User.findById(req.body.toUserId);
    if (!toUser) return res.status(404).json({ message: 'Recipient not found' });

    const msg = await ChatMessage.create({
      fromUserId: req.user._id,
      toUserId: toUser._id,
      body: req.body.body,
    });

    const populated = await ChatMessage.findById(msg._id)
      .populate('fromUserId', 'name')
      .populate('toUserId', 'name');

    res.status(201).json({ message: populated });
  }
);
