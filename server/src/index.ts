import express from 'express';
import cors from 'cors';
import { getDb } from './db/connection.js';
import { config } from './config.js';
import { authRouter } from './routes/auth.js';
import { usersRouter } from './routes/users.js';
import { feedsRouter } from './routes/feeds.js';
import { commentsRouter } from './routes/comments.js';
import { boxRouter } from './routes/box.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

getDb(); // 打开并初始化表结构（schema.sql 幂等）

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/feeds', feedsRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/me', boxRouter);

// 未匹配的 API 路径 → 404（统一 JSON）
app.use('/api', notFoundHandler);

// 静态托管 demo/（Web 演示前端）
app.use(express.static(config.demoDir));

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Wishlist server ready → http://127.0.0.1:${config.port}`);
});
