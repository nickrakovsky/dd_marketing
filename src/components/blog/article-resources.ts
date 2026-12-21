import type { ArticleResourceEvent } from '../../lib/article-resource-placements';

interface Offer {
  title: string;
  description: string;
  format: string;
  action: string;
  covers: { name: string; width: number; height: number; alt?: string }[];
  files: { name: string; label: string }[];
}

function worksheet(key: string, title: string, description: string): Offer {
  return {
    title, description, format: '1 page you can fill in or print', action: 'Subscribe & get the PDF',
    covers: [{ name: key + '.png', width: 265, height: 343 }],
    files: [{ name: key + '.pdf', label: 'Download fillable PDF' }],
  };
}

export const articleResources: Record<ArticleResourceEvent, Offer> = {
  $subscribeColdChain: {
    title: 'Cold chain receiving forms',
    description: 'Use the receiving checklist for each lot. Open the temperature exception record when a load goes on hold. Save blank copies for your team to print or fill in offline.',
    format: '2 fillable PDFs, 1 page each',
    action: 'Subscribe & get both forms',
    covers: [
      { name: 'exception-sheet.png', width: 294, height: 380 },
      { name: 'receiving-sheet.png', width: 294, height: 380 },
    ],
    files: [
      { name: 'refrigerated-receiving-checklist.pdf', label: 'Receiving checklist (PDF)' },
      { name: 'temperature-exception-record.pdf', label: 'Temperature exception record (PDF)' },
    ],
  },
  $subscribeLCCP: {
    title: 'Acing Your Logistics Coordinator Interview',
    description: 'Practice answers to common interview questions, choose questions to ask the hiring manager and review the freight terms you’re likely to hear.',
    format: 'Free PDF, 22 pages',
    action: 'Subscribe & get the guide',
    covers: [{ name: 'interview-cover.png', width: 254, height: 254 }],
    files: [{ name: 'Acing-Your-Logistics-Coordinator-Interview.pdf', label: 'Download the interview guide (PDF)' }],
  },
  $subscribeWarehouseAudit: {
    title: 'Warehouse audit checklist and working pack',
    description: 'For a quick walk-through, use the two-page checklist and action log. For a full audit, track all 28 checks in Excel or print the sheets your team needs.',
    format: '2 fillable pages, an Excel workbook and 47 printable pages',
    action: 'Subscribe & get the audit pack',
    covers: [{ name: 'warehouse-audit.png', width: 265, height: 343 }],
    files: [
      { name: 'warehouse-audit.pdf', label: 'Fillable checklist and action log (2 pages)' },
      { name: 'warehouse-audit-working-pack.xlsx', label: 'Excel workbook (28 checks)' },
      { name: 'warehouse-audit-floor-pack.pdf', label: 'Printable floor sheets (47 pages)' },
    ],
  },
  $subscribescorecards: {
    title: 'Editable carrier scorecard',
    description: 'Keep the three worked examples and enter your own counts in the blank rows. Excel calculates all three rates and the combined score.',
    format: 'Excel workbook',
    action: 'Subscribe & get the workbook',
    covers: [{ name: 'carrier-workbook.svg', width: 400, height: 376, alt: 'Excel scorecard with three example rows and space for your own figures' }],
    files: [{ name: 'Carrier_Scorecard_DataDocks.xlsx', label: 'Download the Excel workbook' }],
  },
  $subscribeDockShiftLog: {
    title: 'Two-week dock shift log',
    description: 'Use one row per truck. Compare unloading time with the time spent waiting for a door or signed paperwork.',
    format: 'CSV for Excel or Google Sheets',
    action: 'Subscribe & get the shift log',
    covers: [{ name: 'dock-shift-log.svg', width: 360, height: 320, alt: 'Blank dock shift log with one row per visit' }],
    files: [{ name: 'dock-shift-log.csv', label: 'Download the shift log (CSV)' }],
  },
  $subscribeManagerReadiness: worksheet('manager-readiness', 'Warehouse manager readiness worksheet',
    'Bring one example each of scheduling, budgeting and coaching to your next review. Agree on a project that fills the biggest gap.'),
  $subscribeIncentivePilot: worksheet('incentive-pilot', 'Team incentive pilot',
    'Write down how the bonus works before the first shift. Keep the accuracy check, exclusions and dispute process on the same sheet.'),
  $subscribeCenterCharter: worksheet('center-charter', 'Center of excellence charter',
    'Set the limits of the center’s authority, choose a pilot and record the evidence you’ll need before a second site adopts the change.'),
  $subscribeShiftCoverage: worksheet('coverage', 'Warehouse shift coverage sheet',
    'List qualified backups, decide what can wait and give the next supervisor a record of the changes.'),
  $subscribeDirectorCase: worksheet('director-case', 'Warehouse director project case',
    'Take one investment proposal to a senior leader. Show the cost, the result at your site and how a second warehouse could test it.'),
};
