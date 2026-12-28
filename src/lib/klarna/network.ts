import { z } from 'zod';

export const attemptId = z.uuidv4();
export const requestUrl = z.url().refine(value => {
  const url = new URL(value);
  return url.origin === 'https://pay.klarna.com' && !url.username && !url.password;
});
export const webStartReply = z.object({ id: attemptId, paymentRequestUrl: requestUrl });
export const webStatusReply = z.union([
  z.object({ state: z.enum(['pending', 'declined', 'review']) }),
  z.object({ state: z.literal('ordered'), cartPreserved: z.boolean().optional() }),
  z.object({ state: z.literal('confirm'), paymentRequestUrl: requestUrl }),
]);
