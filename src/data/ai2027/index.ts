import type { ClusterId, ClusterMeta, ConceptGuide } from './types';
import { RUNTIME_CONCEPTS } from './cluster-runtime';
import { CONTROL_CONCEPTS } from './cluster-control';
import { VERIFICATION_CONCEPTS } from './cluster-verification';
import { ECONOMICS_CONCEPTS } from './cluster-economics';

export type { ConceptGuide, ClusterId, ClusterMeta, DiagramSpec } from './types';

export const CLUSTERS: Record<ClusterId, ClusterMeta> = {
  runtime: {
    id: 'runtime',
    act: 'Act I',
    label: 'Multi-Agent Runtime & Isolation',
    shortLabel: 'Runtime & Isolation',
    tagline: 'Give agents parallel hands, durable schedules, open protocols, and hardware fences.',
    accent: 'violet',
  },
  control: {
    id: 'control',
    act: 'Act II',
    label: 'Specs, Scaffolding & Control Flow',
    shortLabel: 'Specs & Control',
    tagline: 'Turn loose prompts into bounded state machines and verified software factories.',
    accent: 'cyan',
  },
  verification: {
    id: 'verification',
    act: 'Act III',
    label: 'Verification, Evals & Post-Training',
    shortLabel: 'Verification & RL',
    tagline: 'Replace demo vibes with proofs, calibrated graders, pass^k evals, and verifiable rewards.',
    accent: 'green',
  },
  economics: {
    id: 'economics',
    act: 'Act IV',
    label: 'Memory, Context & Inference Economics',
    shortLabel: 'Context & Economics',
    tagline: 'Manage thinking tokens, context RAM, portable skills, and routing like a CFO who ships.',
    accent: 'amber',
  },
};

export const CLUSTER_ORDER: ClusterId[] = ['runtime', 'control', 'verification', 'economics'];

export const CONCEPT_GUIDES: ConceptGuide[] = [
  ...RUNTIME_CONCEPTS,
  ...CONTROL_CONCEPTS,
  ...VERIFICATION_CONCEPTS,
  ...ECONOMICS_CONCEPTS,
].sort((a, b) => Number(a.number) - Number(b.number));

export const CONCEPT_SLUGS: string[] = CONCEPT_GUIDES.map((c) => c.slug);

export function getConceptBySlug(slug: string): ConceptGuide | undefined {
  return CONCEPT_GUIDES.find((c) => c.slug === slug);
}

export function getConceptsByCluster(cluster: ClusterId): ConceptGuide[] {
  return CONCEPT_GUIDES.filter((c) => c.cluster === cluster);
}

export function getRelatedConcepts(slug: string): ConceptGuide[] {
  const current = getConceptBySlug(slug);
  if (!current) return [];
  return current.relatedSlugs
    .map((relSlug) => getConceptBySlug(relSlug))
    .filter((item): item is ConceptGuide => Boolean(item));
}
