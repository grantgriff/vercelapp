// === Stack Layer Types ===
// Maps to Vercel's actual product architecture

export type StackLayerId =
  | "oss-frameworks"      // Layer 1: OSS Frameworks & Libraries
  | "platform-infra"      // Layer 2: Platform Infrastructure
  | "ai-cloud"            // Layer 3: AI Cloud
  | "security-enterprise"; // Layer 4: Security & Enterprise

export type SubCategoryId =
  // Layer 1: OSS
  | "meta-frameworks"
  | "ai-sdks"
  | "ui-systems"
  | "agent-workflows"
  // Layer 2: Platform
  | "serverless-compute"
  | "edge-cdn"
  | "storage-data"
  | "marketplace-integrations"
  | "preview-collaboration"
  // Layer 3: AI Cloud
  | "ai-code-generation"
  | "ai-gateway-inference"
  | "sandboxes-runtime"
  | "agent-orchestration"
  | "ai-protocols"
  | "ai-agents"
  | "ai-security"
  // Layer 4: Security
  | "waf-ddos"
  | "compliance-identity"
  | "feature-management"
  | "deployment-protection";

export interface StackLayer {
  id: StackLayerId;
  name: string;
  tagline: string;
  color: string;
  subCategories: SubCategory[];
}

export interface SubCategory {
  id: SubCategoryId;
  name: string;
  description: string;
  vercelProduct: string;
  vercelProductDescription: string;
}

// === Company Types ===

export type FundingStage =
  | "Pre-Seed"
  | "Seed"
  | "Series A"
  | "Series B"
  | "Series C"
  | "Series D+"
  | "Public"
  | "Acquired"
  | "Bootstrapped"
  | "Open Source";

export type Priority = "high" | "medium" | "low";
export type OpportunityType = "acquisition" | "partnership" | "investment" | "monitor";

export interface Company {
  id: string;
  name: string;
  website: string;
  description: string;
  layerId: StackLayerId;
  subCategoryId: SubCategoryId;
  fundingStage: FundingStage;
  fundingAmount?: string;
  teamSize?: string;
  founded?: string;
  headquarters?: string;
  investors?: string[];
  priority: Priority;
  opportunityType: OpportunityType;
  relevanceScore: number; // 0-100
  momentumSignals: MomentumSignal[];
  aiCloudRelevance: string;
  mnaRationale?: string;
  tags: string[];
  lastUpdated: string;
  isUserAdded?: boolean;
}

export interface MomentumSignal {
  type: "funding" | "product_launch" | "hiring" | "partnership" | "news" | "blog";
  title: string;
  url?: string;
  date: string;
  summary: string;
}

// === Digest / Newsletter Types ===

export interface WeeklyDigest {
  weekOf: string;
  companies: DigestCompanyEntry[];
  topInsight: string;
}

export interface DigestCompanyEntry {
  companyId: string;
  highlights: string[];
  blogPosts: BlogPost[];
  newsItems: NewsItem[];
}

export interface BlogPost {
  title: string;
  url: string;
  date: string;
  summary: string;
}

export interface NewsItem {
  title: string;
  source: string;
  url: string;
  date: string;
  summary: string;
}

export interface NewsletterConfig {
  email: string;
  frequency: "weekly" | "biweekly" | "monthly";
  layerFilters: StackLayerId[];
  priorityFilter: Priority[];
  enabled: boolean;
  lastSent?: string;
  nextSend?: string;
}

// === App State ===

export interface AppState {
  companies: Company[];
  newsletterConfig: NewsletterConfig;
}
