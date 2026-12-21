export const scenarios = [
  {
    id: 'network',
    label: 'Coordinating the network',
    pairing: 'Logistics expertise and partner relationships',
    context: 'A supplier wants the same booking rules at every warehouse.',
    tension: 'Who can agree to one booking policy?',
    explanation: 'The CoE can draft the policy, but someone with authority across all the sites has to approve it.',
    link: 'ownership',
  },
  {
    id: 'advice',
    label: 'Advising across company boundaries',
    pairing: 'Partner relationships and local control',
    context: 'Two sites offer the same carrier a morning slot.',
    tension: 'Can the carrier make both stops?',
    explanation: 'If one truck serves both sites, the CoE can help the local schedulers allow time for unloading and travel.',
    link: 'planning',
  },
  {
    id: 'analytics',
    label: 'Analyzing from within',
    pairing: 'Logistics analysis and an internal advisory role',
    context: 'The supplier records arrival at the gate.',
    tension: 'Which arrival time counts?',
    explanation: 'The warehouse records it at the door. Agree on one event before comparing on-time delivery rates.',
    link: 'data',
  },
] as const;
