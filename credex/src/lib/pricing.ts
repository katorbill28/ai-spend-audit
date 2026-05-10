import type { ToolId, UseCase } from "./types";

export type Plan = {
  id: string;
  name: string;
  monthlyPerSeat?: number;
  flatMonthly?: number;
  minSeats?: number;
  enterprise?: boolean;
  notes: string;
};

export type Tool = {
  id: ToolId;
  name: string;
  plans: Plan[];
  strengths: UseCase[];
};

export const CREDIT_DISCOUNT = 0.35;

export const tools: Tool[] = [
  {
    id: "cursor",
    name: "Cursor",
    strengths: ["coding", "mixed"],
    plans: [
      { id: "hobby", name: "Hobby", monthlyPerSeat: 0, notes: "Free individual use." },
      { id: "pro", name: "Pro", monthlyPerSeat: 20, notes: "Individual developer plan." },
      { id: "business", name: "Business", monthlyPerSeat: 40, notes: "Team controls and admin." },
      { id: "enterprise", name: "Enterprise", monthlyPerSeat: 80, enterprise: true, notes: "Custom enterprise estimate." }
    ]
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    strengths: ["coding", "mixed"],
    plans: [
      { id: "individual", name: "Individual", monthlyPerSeat: 10, notes: "Solo developer coding assistant." },
      { id: "business", name: "Business", monthlyPerSeat: 19, notes: "Organization policy and admin controls." },
      { id: "enterprise", name: "Enterprise", monthlyPerSeat: 39, enterprise: true, notes: "Enterprise features and knowledge base." }
    ]
  },
  {
    id: "claude",
    name: "Claude",
    strengths: ["writing", "research", "coding", "mixed"],
    plans: [
      { id: "free", name: "Free", monthlyPerSeat: 0, notes: "Limited personal use." },
      { id: "pro", name: "Pro", monthlyPerSeat: 20, notes: "Individual productivity plan." },
      { id: "max", name: "Max", monthlyPerSeat: 100, notes: "Heavy individual usage." },
      { id: "team", name: "Team", monthlyPerSeat: 30, minSeats: 5, notes: "Team plan with collaboration controls." },
      { id: "enterprise", name: "Enterprise", monthlyPerSeat: 60, enterprise: true, notes: "Enterprise estimate." },
      { id: "api", name: "API direct", flatMonthly: 0, notes: "Usage billed by tokens; user-entered spend retained." }
    ]
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    strengths: ["writing", "data", "research", "mixed"],
    plans: [
      { id: "plus", name: "Plus", monthlyPerSeat: 20, notes: "Individual plan." },
      { id: "team", name: "Team", monthlyPerSeat: 30, minSeats: 2, notes: "Workspace features for small teams." },
      { id: "enterprise", name: "Enterprise", monthlyPerSeat: 60, enterprise: true, notes: "Enterprise estimate." },
      { id: "api", name: "API direct", flatMonthly: 0, notes: "Usage billed by tokens; user-entered spend retained." }
    ]
  },
  {
    id: "anthropic-api",
    name: "Anthropic API direct",
    strengths: ["research", "writing", "coding", "mixed"],
    plans: [{ id: "api", name: "API direct", flatMonthly: 0, notes: "Usage billed by tokens; user-entered spend retained." }]
  },
  {
    id: "openai-api",
    name: "OpenAI API direct",
    strengths: ["data", "writing", "research", "mixed"],
    plans: [{ id: "api", name: "API direct", flatMonthly: 0, notes: "Usage billed by tokens; user-entered spend retained." }]
  },
  {
    id: "gemini",
    name: "Gemini",
    strengths: ["data", "research", "writing", "mixed"],
    plans: [
      { id: "pro", name: "Google AI Pro", monthlyPerSeat: 19.99, notes: "Individual AI subscription." },
      { id: "ultra", name: "Google AI Ultra", monthlyPerSeat: 249.99, notes: "High-end individual subscription." },
      { id: "api", name: "API", flatMonthly: 0, notes: "Usage billed by tokens; user-entered spend retained." }
    ]
  },
  {
    id: "windsurf",
    name: "Windsurf",
    strengths: ["coding", "mixed"],
    plans: [
      { id: "free", name: "Free", monthlyPerSeat: 0, notes: "Limited individual plan." },
      { id: "pro", name: "Pro", monthlyPerSeat: 15, notes: "Individual developer plan." },
      { id: "teams", name: "Teams", monthlyPerSeat: 30, notes: "Team controls." },
      { id: "enterprise", name: "Enterprise", monthlyPerSeat: 60, enterprise: true, notes: "Enterprise estimate." }
    ]
  }
];

export function getTool(id: ToolId) {
  const tool = tools.find((candidate) => candidate.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}

export function getPlan(toolId: ToolId, planId: string) {
  const plan = getTool(toolId).plans.find((candidate) => candidate.id === planId);
  if (!plan) throw new Error(`Unknown plan ${planId} for ${toolId}`);
  return plan;
}

export function listPlans(toolId: ToolId) {
  return getTool(toolId).plans;
}

export const supportedTools = tools;
