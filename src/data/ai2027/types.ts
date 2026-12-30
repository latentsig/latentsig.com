export type ClusterId = 'runtime' | 'control' | 'verification' | 'economics';

export interface ClusterMeta {
  id: ClusterId;
  act: string;
  label: string;
  shortLabel: string;
  tagline: string;
  accent: 'violet' | 'cyan' | 'green' | 'amber';
}

export interface DiagramNode {
  tag: string;
  title: string;
  detail: string;
  tone?: 'default' | 'primary' | 'accent' | 'success' | 'warn' | 'danger';
}

export interface DiagramStage {
  label?: string;
  layout?: 'row' | 'stack' | 'grid';
  nodes: DiagramNode[];
}

export interface DiagramMetric {
  label: string;
  value: string;
  tone?: 'default' | 'accent' | 'success' | 'warn' | 'danger';
}

export interface DiagramSpec {
  figureNumber: string;
  title: string;
  subtitle: string;
  stages: DiagramStage[];
  feedbackLoop?: string;
  metrics?: DiagramMetric[];
  caption: string;
}

export interface SectionBlock {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  codeTitle?: string;
  code?: string;
}

export interface ThreeRule {
  title: string;
  body: string;
}

export interface FailureMode {
  mode: string;
  symptom: string;
  cause: string;
  fix: string;
}

export interface ResourceLink {
  title: string;
  source: string;
  url: string;
  note: string;
}

export interface InternalLink {
  title: string;
  href: string;
  note: string;
}

export interface ConceptGuide {
  number: string;
  slug: string;
  title: string;
  shortTitle: string;
  kicker: string;
  cluster: ClusterId;
  readTime: string;
  tldr: string;
  oneLiner: string;
  humanAnalogy: {
    heading: string;
    paragraphs: string[];
  };
  whyNow2027: string[];
  diagram: DiagramSpec;
  sections: SectionBlock[];
  threeRules: [ThreeRule, ThreeRule, ThreeRule];
  failureModes: FailureMode[];
  checklist: string[];
  whenNotToUse: string;
  executiveTakeaway: string;
  primaryPaper: {
    citation: string;
    url: string;
  };
  resources: ResourceLink[];
  latentsigLinks: InternalLink[];
  relatedSlugs: [string, string, string];
}
