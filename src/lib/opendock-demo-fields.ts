export const demoPriorities = {
  admin: 'Cut down on calls, emails and data entry.',
  rules: 'A schedule that fits our loads and our operation.',
  visibility: 'Keep the office and dock floor informed.',
  help: 'Help making the system work for our operation.',
} as const;

/** Match the two calculator controls and the choice the visitor actually saw. */
export function comparisonFields(answers: unknown) {
  if (!answers || typeof answers !== 'object') return;
  const { appointmentsPerDay, adminMinutesPerAppointment, priority } = answers as Record<string, unknown>;
  if (typeof appointmentsPerDay !== 'number' || appointmentsPerDay < 5 || appointmentsPerDay > 200 ||
      appointmentsPerDay % 5 !== 0) return;
  if (typeof adminMinutesPerAppointment !== 'number' || !Number.isInteger(adminMinutesPerAppointment) ||
      adminMinutesPerAppointment < 1 || adminMinutesPerAppointment > 15) return;
  if (typeof priority !== 'string' || !Object.hasOwn(demoPriorities, priority)) return;
  return {
    appointments_per_day: appointmentsPerDay,
    minutes_per_appointment: adminMinutesPerAppointment,
    what_matters_most: demoPriorities[priority as keyof typeof demoPriorities],
  };
}
