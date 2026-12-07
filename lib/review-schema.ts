import { z } from "zod";

export const reviewFormSchema = z.object({
  token: z.string().regex(/^[\w-]{16,64}$/),
  rating: z.coerce.number().int().min(1, "Please choose a star rating.").max(5),
  title: z.string().trim().max(80, "Keep the headline under 80 characters.").default(""),
  body: z.string().trim().min(20, "Tell us a little more: at least a couple of sentences.").max(1500, "Please keep it under 1,500 characters."),
  displayName: z.string().trim().min(1, "Please add the name to show.").max(30),
  city: z.string().trim().max(40).default(""),
  tripType: z.enum(["business", "getaway", "extended", "celebration"]).optional().or(z.literal("").transform(() => undefined)),
  consent: z.literal("on", { error: "Please confirm you're happy for us to publish this." }),
});

export type ReviewActionState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; rating?: number } | null;
