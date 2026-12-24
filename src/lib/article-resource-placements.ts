import type { RESOURCE_NAMES } from './bento-profile-fields';

// One resource can appear at several points in the same article. Keep its
// attribution and the proxy's opt-in allowlist tied to the same placements.
const coldChain = { slug: 'cold-chain-compliance', event: '$subscribeColdChain', ctaId: 'cold-chain-dock-forms' } as const;
const interview = { slug: 'logistics-coordinator-career-path', event: '$subscribeLCCP' } as const;
const audit = { slug: 'warehouse-audit-checklist', event: '$subscribeWarehouseAudit' } as const;
const scorecard = { slug: 'carrier-scorecards', event: '$subscribescorecards' } as const;

export const articlePlacements = {
  'receiving-download': coldChain,
  'receiving-download-end': coldChain,
  'interview-guide': { ...interview, ctaId: 'resource-top' },
  'interview-guide-end': { ...interview, ctaId: 'resource-bottom' },
  'warehouse-audit-sheet': { ...audit, ctaId: 'warehouse-audit' },
  'dock-audit-sheet': { ...audit, ctaId: 'dock-audit-sheet' },
  'manager-readiness-sheet': { slug: 'warehouse-management-career', event: '$subscribeManagerReadiness', ctaId: 'manager-readiness' },
  'incentive-pilot-sheet': { slug: 'warehouse-motivation', event: '$subscribeIncentivePilot', ctaId: 'incentive-pilot' },
  'scorecard-1': { ...scorecard, ctaId: 'resource-top' },
  'scorecard-2': { ...scorecard, ctaId: 'resource-middle' },
  'scorecard-3': { ...scorecard, ctaId: 'resource-bottom' },
  'dock-shift-log-sheet': { slug: 'loading-dock-congestion', event: '$subscribeDockShiftLog', ctaId: 'dock-shift-log' },
  'center-charter-sheet': { slug: 'what-is-a-supply-chain-center-of-excellence', event: '$subscribeCenterCharter', ctaId: 'center-charter' },
  'coverage-sheet': { slug: 'reduced-headcount', event: '$subscribeShiftCoverage', ctaId: 'coverage' },
  'director-case-sheet': { slug: 'become-a-warehouse-director', event: '$subscribeDirectorCase', ctaId: 'director-case' },
} as const satisfies Record<string, { event: keyof typeof RESOURCE_NAMES; slug: string; ctaId: string }>;

export type ArticlePlacement = keyof typeof articlePlacements;
export type ArticleResourceEvent = typeof articlePlacements[ArticlePlacement]['event'];
