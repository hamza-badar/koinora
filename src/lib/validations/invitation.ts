import { z } from "zod";

export const invitationLookupSchema = z.object({
  codeOrUrl: z.string().trim().min(6).max(2048),
});

export const invitationEmailSchema = z.object({
  agreement_id: z.string().uuid(),
  email: z.string().email().optional().nullable(),
});

export const acceptInvitationSchema = z.object({
  token: z.string().trim().min(20).max(512),
});
