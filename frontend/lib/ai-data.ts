/* =========================================================================
   AI Chat — Domain types & mock data
   ========================================================================= */

export type ModelId = "fast" | "balanced" | "reasoning";

export interface AIModel {
  id: ModelId;
  name: string;
  tagline: string;
  description: string;
  icon: "spark" | "balance" | "brain";
}

export const AI_MODELS: AIModel[] = [
  {
    id: "fast",
    name: "Fast",
    tagline: "Quick responses",
    description: "Optimized for speed. Best for quick questions and short tasks.",
    icon: "spark",
  },
  {
    id: "balanced",
    name: "Balanced",
    tagline: "Best for everyday use",
    description: "A blend of speed and depth. Great for most conversations.",
    icon: "balance",
  },
  {
    id: "reasoning",
    name: "Reasoning",
    tagline: "Complex problems",
    description: "Thinks step by step. Ideal for math, planning, and analysis.",
    icon: "brain",
  },
];

export type ConversationStatus = "normal" | "pinned" | "archived";

export interface Conversation {
  id: string;
  title: string;
  preview: string;
  group: "Today" | "Yesterday" | "Previous 7 Days" | "Older";
  time: string;
  status: ConversationStatus;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  status?: "streaming" | "complete" | "error";
}

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    title: "Building a React application",
    preview: "Let's structure the project with a clear component…",
    group: "Today",
    time: "2:14 PM",
    status: "normal",
  },
  {
    id: "c2",
    title: "API architecture discussion",
    preview: "For the service layer, I'd separate concerns into…",
    group: "Today",
    time: "11:02 AM",
    status: "normal",
  },
  {
    id: "c3",
    title: "Debugging authentication",
    preview: "The token expires before the refresh fires — here's…",
    group: "Today",
    time: "9:47 AM",
    status: "pinned",
  },
  {
    id: "c4",
    title: "Database optimization",
    preview: "Add a composite index on (user_id, created_at) to…",
    group: "Yesterday",
    time: "4:30 PM",
    status: "normal",
  },
  {
    id: "c5",
    title: "UI design discussion",
    preview: "Keep the hierarchy flat and let whitespace do the…",
    group: "Yesterday",
    time: "1:18 PM",
    status: "normal",
  },
  {
    id: "c6",
    title: "Project architecture",
    preview: "A modular monolith keeps things simple until you…",
    group: "Previous 7 Days",
    time: "Mon",
    status: "normal",
  },
  {
    id: "c7",
    title: "Deployment strategy",
    preview: "Blue-green minimizes downtime during the cutover…",
    group: "Previous 7 Days",
    time: "Sun",
    status: "normal",
  },
  {
    id: "c8",
    title: "Redis caching strategy",
    preview: "Use a write-through cache with a TTL of five minutes…",
    group: "Previous 7 Days",
    time: "Fri",
    status: "normal",
  },
];

export const SEED_MESSAGES: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: "m1",
      role: "user",
      content: "How should I structure a production React application?",
    },
    {
      id: "m2",
      role: "assistant",
      content:
        "A clean production React app usually separates three concerns:\n\n1. **Feature modules** — group components, hooks, and state by domain rather than by type.\n2. **Shared UI** — generic, reusable primitives live in a `components/ui` folder.\n3. **Data layer** — keep API calls in dedicated clients so components stay presentation-only.\n\nStart small. Reach for a router, a state library, and a component kit, then let the feature folders grow naturally.",
      status: "complete",
    },
  ],
  c3: [
    {
      id: "m1",
      role: "user",
      content: "My auth token keeps expiring before the refresh fires.",
    },
    {
      id: "m2",
      role: "assistant",
      content:
        "That's a classic race condition. The refresh usually fires on a 401, but if two requests fail at once you get two refreshes. Wrap the refresh in a single in-flight promise so concurrent calls share one token exchange.",
      status: "complete",
    },
  ],
};

export interface PromptSuggestion {
  id: string;
  icon: "build" | "learn" | "code" | "analyze";
  title: string;
  desc: string;
  prompt: string;
}

export const PROMPT_SUGGESTIONS: PromptSuggestion[] = [
  {
    id: "p1",
    icon: "build",
    title: "Build something",
    desc: "Plan a project, outline a feature, or draft a doc.",
    prompt: "Help me plan the architecture for a new side project.",
  },
  {
    id: "p2",
    icon: "learn",
    title: "Learn",
    desc: "Explain a concept clearly, step by step.",
    prompt: "Explain how vector databases work in simple terms.",
  },
  {
    id: "p3",
    icon: "code",
    title: "Write code",
    desc: "Generate, refactor, or debug a snippet.",
    prompt: "Write a debounced search hook in TypeScript.",
  },
  {
    id: "p4",
    icon: "analyze",
    title: "Analyze",
    desc: "Break down a problem or review an idea.",
    prompt: "Help me analyze why our API latency spikes at peak.",
  },
];

export const TOOLS = [
  { id: "web", label: "Web Search", icon: "globe", desc: "Search the live web" },
  { id: "code", label: "Code", icon: "code", desc: "Run & explain code" },
  { id: "files", label: "Analyze Files", icon: "files", desc: "Read attached documents" },
  { id: "image", label: "Create Image", icon: "image", desc: "Generate an image" },
  { id: "reason", label: "Advanced Reasoning", icon: "brain", desc: "Deeper multi-step thinking" },
];

/* A canned streaming reply used to simulate assistant responses. */
export const SAMPLE_REPLY =
  "Good question. Here's how I'd approach it:\n\n1. **Start with the outcome** — define what success looks like before choosing tools.\n2. **Reduce surface area** — split the problem into the smallest pieces that can be verified independently.\n3. **Measure, then optimize** — guess less, profile more.\n\nIf you share the specific context, I can turn this into a concrete, step-by-step plan you can act on today.";
