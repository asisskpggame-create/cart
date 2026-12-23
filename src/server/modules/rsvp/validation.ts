import { z } from 'zod';
export const rsvpSchema = z
  .object({
    eventId: z.number().int().positive().max(2147483647),
    token: z.string().trim().min(1).max(256).optional(),
    respondentName: z.string().trim().min(1).max(200),
    attendanceStatus: z.enum(['attending', 'maybe', 'declined']),
    guestCount: z.number().int().min(0).max(100),
    dietaryNotes: z.string().max(1000).optional(),
    customAnswersJson: z.record(z.string().max(100), z.string().max(1000)).optional(),
    messageToHosts: z.string().max(2000).optional(),
  })
  .refine(
    (v) =>
      (v.attendanceStatus === 'declined' || v.guestCount >= 1) &&
      JSON.stringify(v.customAnswersJson ?? {}).length <= 4000
  );
