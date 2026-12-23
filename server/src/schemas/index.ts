import { z } from 'zod';

/* 请求体 zod 校验（03 5.2 各接口入参） */

const tagsSchema = z.array(z.string().min(1).max(12)).max(3).optional();
// demo 期图片为相对路径（如 assets/images/headphones.jpg），上线期换 URL 图床；放宽为普通字符串
// 上限 9 张，对齐前端 MAX_IMAGES=9 与 02 规范「九宫格」布局口径
const imagesSchema = z.array(z.string().min(1).max(200)).max(9).optional();

export const createFeedSchema = z.object({
  title: z.string().trim().max(60).optional(),
  option_a: z.string().trim().min(1, '选项 A 不能为空').max(40),
  option_b: z.string().trim().max(40).optional(),
  tags: tagsSchema,
  images: imagesSchema,
});

export const updateFeedSchema = z.object({
  title: z.string().trim().max(60).optional(),
  option_a: z.string().trim().min(1).max(40).optional(),
  option_b: z.string().trim().max(40).optional(),
  tags: tagsSchema,
  images: imagesSchema,
});

export const voteSchema = z.object({
  vote: z.enum(['a', 'b', 'none']),
  text: z.string().trim().max(300).optional(),
});

export const adoptSchema = z.object({
  comment_id: z.string().min(1),
});

export const fillSchema = z.object({
  vote: z.enum(['a', 'b', 'none']),
});
