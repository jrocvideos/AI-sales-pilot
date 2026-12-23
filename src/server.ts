import Fastify from "fastify";
import cors from "@fastify/cors";
import { z } from "zod";
import { config, publishingEnabled } from "./config.js";
import { createSalesDraft, type KnowledgeFact, type GenerationTone, type ConversationStage } from "./agents/sales-agent.js";
import { createCommentDraft } from "./agents/comment-agent.js";

const app = Fastify({ logger: true, bodyLimit: 64 * 1024 });
await app.register(cors, { origin: false });

const draftSchema = z.object({
  customerMessage: z.string().trim().min(1).max(5000),
  generationTone: z.enum(["progressive", "greatest", "silent", "boomer", "gen_x", "millennial", "gen_z"]).optional(),
  conversationStage: z.enum(["sales", "closing"]).optional(),
  channel: z.enum(["instagram", "tiktok", "web", "other"]).default("other"),
  businessName: z.string().trim().max(200).optional(),
  conversationHistory: z.array(z.object({
    role: z.enum(["customer", "assistant"]),
    content: z.string().max(5000)
  })).max(30).optional(),
  knowledge: z.array(z.object({
    title: z.string().min(1).max(200),
    content: z.string().min(1).max(5000),
    source: z.string().max(500).optional()
  })).max(100).default([])
});

app.get("/health", async () => ({
  status: "ok",
  service: "ai-sales-pilot",
  mode: "draft-only",
  publishingEnabled
}));

app.post("/v1/drafts/sales-reply", async (request, reply) => {
  const parsed = draftSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });
  }

  try {
    const input = {
      ...parsed.data,
      generationTone: parsed.data.generationTone as GenerationTone | undefined,
      conversationStage: parsed.data.conversationStage as ConversationStage | undefined,
      knowledge: parsed.data.knowledge as KnowledgeFact[]
    };
    const draft = await createSalesDraft(input, config.OPENAI_API_KEY, config.OPENAI_MODEL);
    return reply.send({
      status: "draft_created",
      publishing: false,
      draft,
      notice: "This endpoint creates a draft only. It does not send or publish messages."
    });
  } catch (error) {
    request.log.error({ error }, "Failed to create sales draft");
    return reply.code(503).send({
      error: "draft_unavailable",
      message: error instanceof Error ? error.message : "Unknown drafting error"
    });
  }
});

const commentSchema = z.object({
  comment: z.string().trim().min(1).max(5000),
  postContext: z.string().max(5000).optional(),
  businessName: z.string().trim().max(200).optional(),
  knowledge: z.array(z.object({
    title: z.string().min(1).max(200),
    content: z.string().min(1).max(5000),
    source: z.string().max(500).optional()
  })).max(100).default([])
});

app.post("/v1/drafts/comment-reply", async (request, reply) => {
  const parsed = commentSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });
  }
  try {
    const draft = await createCommentDraft(
      { ...parsed.data, knowledge: parsed.data.knowledge as KnowledgeFact[] },
      config.OPENAI_API_KEY,
      config.OPENAI_MODEL
    );
    return reply.send({
      status: "draft_created",
      publishing: false,
      draft,
      notice: "This endpoint creates a draft only. It does not publish a public comment."
    });
  } catch (error) {
    request.log.error({ error }, "Failed to create comment draft");
    return reply.code(503).send({
      error: "draft_unavailable",
      message: error instanceof Error ? error.message : "Unknown drafting error"
    });
  }
});

app.setErrorHandler((error, request, reply) => {
  request.log.error({ error }, "Unhandled request error");
  reply.code(500).send({ error: "internal_error" });
});

try {
  await app.listen({ port: config.PORT, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
