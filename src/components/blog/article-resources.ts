import type { ArticlePlacement, ArticleResourceEvent } from '../../lib/article-resource-placements';

interface DownloadFile {
  name: string;
  label: string;
}

export interface Preview {
  src: string;
  width: number;
  height: number;
  alt?: string;
}

interface BundleFile extends DownloadFile {
  preview: Preview;
  title: string;
  use: string;
}

export type Offer = {
  title: string;
  action: string;
} & (
  | { size: 'big'; files: BundleFile[] }
  | { size: 'medium'; description: string; format: string; covers: Preview[]; files: DownloadFile[] }
  | { size: 'small'; description: string; format?: string; files: [DownloadFile] }
);

function worksheet(key: string, title: string, description: string): Offer {
  return {
    size: 'small', title, description, format: '1 page you can fill in or print', action: 'Subscribe & get the PDF',
    files: [{ name: key + '.pdf', label: 'Download fillable PDF' }],
  };
}

// A placement can offer its own file while sharing signup access with the rest of the pack.
export const articleResources: Record<ArticleResourceEvent, Offer> & Partial<Record<ArticlePlacement, Offer>> = {
  $subscribeColdChain: {
    size: 'medium',
    title: 'Cold chain receiving forms',
    description: 'Use the receiving checklist for each lot. Open the temperature exception record when a load goes on hold. Save blank copies for your team to print or fill in offline.',
    format: '2 fillable PDFs, 1 page each',
    action: 'Subscribe & get both forms',
    covers: [
      { src: '/images/article-resources/exception-sheet.png', width: 294, height: 380 },
      { src: '/images/article-resources/receiving-sheet.png', width: 294, height: 380 },
    ],
    files: [
      { name: 'refrigerated-receiving-checklist.pdf', label: 'Receiving checklist (PDF)' },
      { name: 'temperature-exception-record.pdf', label: 'Temperature exception record (PDF)' },
    ],
  },
  $subscribeLCCP: {
    size: 'medium',
    title: 'Acing Your Logistics Coordinator Interview',
    description: 'Practice answers to common interview questions, choose questions to ask the hiring manager and review the freight terms you’re likely to hear.',
    format: 'Free PDF, 22 pages',
    action: 'Subscribe & get the guide',
    covers: [{ src: '/images/article-resources/interview-cover.png', width: 254, height: 254 }],
    files: [{ name: 'Acing-Your-Logistics-Coordinator-Interview.pdf', label: 'Download the interview guide (PDF)' }],
  },
  'dock-audit-sheet': worksheet('dock-audit-sheet', 'Dock audit sheet for one delivery',
    'Compare the booking with the count at the door. Record what can go to picking, what stays on hold and who will follow up.'),
  $subscribeWarehouseAudit: {
    size: 'big',
    title: 'Warehouse audit checklist and working pack',
    action: 'Subscribe & get the audit pack',
    files: [
      {
        name: 'warehouse-audit.pdf', label: 'Fillable checklist and action log (2 pages)',
        title: 'Audit checklist', use: 'Log checks and actions on two fillable pages (PDF).',
        preview: { src: '/images/article-resources/warehouse-audit.png', width: 265, height: 343 },
      },
      {
        name: 'warehouse-audit-working-pack.xlsx', label: 'Excel workbook (28 checks)',
        title: 'Excel workbook', use: 'Track all 28 checks and assign follow-up actions (XLSX).',
        preview: { src: '/images/article-resources/warehouse-audit-workbook.png', width: 680, height: 540 },
      },
      {
        name: 'warehouse-audit-floor-pack.pdf', label: 'Printable floor sheets (47 pages)',
        title: 'Floor sheets', use: 'Print the sheets you need from the 47-page pack (PDF).',
        preview: { src: '/images/article-resources/warehouse-audit-floor.png', width: 354, height: 500 },
      },
    ],
  },
  $subscribescorecards: {
    size: 'medium',
    title: 'Editable carrier scorecard',
    description: 'Keep the three worked examples and enter your own counts in the blank rows. Excel calculates all three rates and the combined score.',
    format: 'Excel workbook',
    action: 'Subscribe & get the workbook',
    // Two portrait excerpts from the same Scorecard worksheet.
    covers: [
      { src: '/images/article-resources/carrier-rates.png', width: 588, height: 760, alt: 'Calculated service rates and scores for three example carriers' },
      { src: '/images/article-resources/carrier-counts.png', width: 588, height: 760, alt: 'Example offer and delivery counts above blank rows for your carriers' },
    ],
    files: [{ name: 'Carrier_Scorecard_DataDocks.xlsx', label: 'Download the Excel workbook' }],
  },
  $subscribeDockShiftLog: {
    size: 'small',
    title: 'Two-week dock shift log',
    description: 'Use one row per truck. Compare unloading time with the time spent waiting for a door or signed paperwork.',
    format: 'CSV for Excel or Google Sheets',
    action: 'Subscribe & get the shift log',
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
