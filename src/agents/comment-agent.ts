import OpenAI from "openai";
import { detectEscalation, type KnowledgeFact } from "./sales-agent.js";

export type CommentInput = {
  comment: string;
  postContext?: string;
  businessName?: string;
  knowledge: KnowledgeFact[];
};

export type CommentDraft = {
  reply: string;
  category: "product_question" | "buying_signal" | "positive" | "negative" | "spam" | "other";
  sentiment: "positive" | "neutral" | "negative";
  escalationRequired: boolean;
  escalationReason?: string;
  suggestedAction: string;
  usedKnowledge: string[];
};

export async function createCommentDraft(
  input: CommentInput,
  apiKey: string,
  model: string
): Promise<CommentDraft> {
  const escalation = detectEscalation(input.comment);
  if (escalation.required) {
    return {
      reply: /refund|money back|reverse (this )?charge|dispute (this )?charge|chargeback/i.test(input.comment)
        ? "For payment details, please check your Stripe or Square receipt or transaction record. We can't issue or promise refunds here. I'll route your request to the business support team for review."
        : "Thanks for raising this. A member of our team should review it and follow up.",
      category: "negative",
      sentiment: "negative",
      escalationRequired: true,
      escalationReason: escalation.reason,
      suggestedAction: "Route to human review. Do not auto-publish.",
      usedKnowledge: []
    };
  }
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured; AI drafting is unavailable.");

  const client = new OpenAI({ apiKey });
  const facts = input.knowledge.map((f) => `- ${f.title}: ${f.content}`).join("\n");
  const completion = await client.chat.completions.create({
    model,
    temperature: 0.25,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You draft concise, natural public social-media comment replies for ${input.businessName || "a business"}.
Be human, helpful, specific, and never pushy. Acknowledge the actual comment.
For buying signals, invite a relevant next step without pretending a DM was sent.
For complaints, avoid arguing, blame, or disclosing private customer information; recommend human follow-up.
Never invent product facts, pricing, availability, discounts, urgency, guarantees, or links. Never process, negotiate, promise, approve, or deny refunds. For payment status, direct the customer to their Stripe or Square receipt/transaction record and route refund requests or charge disputes to human support. Do not imply that a refund or reversal has occurred.
Use only approved facts below. If the answer is not supported, say the team can confirm.
Do not reveal private information. Do not make claims about actions already taken.
Approved facts:
${facts || "No approved facts available. Do not make business-specific claims."}
Return JSON with reply, category (product_question|buying_signal|positive|negative|spam|other),
sentiment (positive|neutral|negative), escalationRequired (boolean),
escalationReason (string), suggestedAction (string), usedKnowledge (string array).`
      },
      {
        role: "user",
        content: `Post context: ${input.postContext || "Not provided"}\nComment: ${input.comment}`
      }
    ]
  });
  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("The AI provider returned an empty comment draft.");
  const parsed = JSON.parse(raw) as CommentDraft;
  if (!parsed.reply || !parsed.category || !parsed.sentiment) {
    throw new Error("The AI provider returned an incomplete comment draft.");
  }
  return { ...parsed, escalationRequired: Boolean(parsed.escalationRequired), usedKnowledge: parsed.usedKnowledge ?? [] };
}
