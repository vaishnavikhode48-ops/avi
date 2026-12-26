import { handleGenerateLesson } from '../lib/generateLesson';
import type { HttpLikeRequest, HttpLikeResponse } from '../lib/generateLesson';

export default async function handler(req: HttpLikeRequest, res: HttpLikeResponse) {
  return handleGenerateLesson(req, res);
}
