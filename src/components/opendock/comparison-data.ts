import { demoPriorities } from '@/lib/opendock-demo-fields';

export const openingComparisons = [
  {
    key: 'admin',
    label: demoPriorities.admin,
    copy: (weeklyTime: string) => `Reduce those ${weeklyTime} of weekly admin. DataDocks applies your customer and load-specific rules at booking, cutting the exceptions your team has to resolve by phone or email.`,
    sources: [
      'https://docs.datadocks.com/locations/current/carrier-portal/',
      'https://docs.datadocks.com/locations/current/advanced/triggers/',
      'https://lp.opendock.com/dock-scheduling-setup-guide',
    ],
  },
  {
    key: 'rules',
    label: demoPriorities.rules,
    copy: (weeklyTime: string) => `Apply your rules to complete load information and optimise the schedule. Spend more of those ${weeklyTime} improving the operation, with less carrier chasing and fewer misunderstandings.`,
    sources: [
      'https://docs.datadocks.com/locations/current/advanced/location-settings/',
      'https://lp.opendock.com/dock-scheduling-setup-guide',
    ],
  },
  {
    key: 'visibility',
    label: demoPriorities.visibility,
    copy: (weeklyTime: string) => `Spend less of those ${weeklyTime} answering “What is this truck?” Keep the office and dock floor informed about each load and ready for what’s arriving.`,
    sources: [
      'https://datadocks.com/',
      'https://docs.datadocks.com/locations/current/reports/scorecard-reports/',
      'https://lp.opendock.com/dock-scheduling-setup-guide',
    ],
  },
  {
    key: 'help',
    label: demoPriorities.help,
    copy: (weeklyTime: string) => `Don’t add figuring out the system to your ${weeklyTime} of weekly admin. Your dedicated DataDocks team provides ongoing support, configuration and customisation around your operation.`,
    sources: [
      'https://datadocks.com/',
      'https://lp.opendock.com/onboarding-resource-guide-hub',
    ],
  },
] as const;

export function formatWeeklyAdminHours(weeklyHours: number) {
  const roundedHours = Math.round(weeklyHours * 10) / 10;
  const hours = roundedHours.toLocaleString('en', { maximumFractionDigits: 1 });
  const unit = roundedHours === 1 ? 'hour' : 'hours';
  return { hours, unit, phrase: `${hours} ${unit}` };
}
