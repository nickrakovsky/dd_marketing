// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { buildBentoEvent } from '../bento-track-payload';
import { BentoDemoClient } from './demo-bento';
import { person, testLead } from './demo-test-fixtures';
import { leadContext } from './demo-validation';

const origin = 'https://datadocks.com';
const source = '/datadocks-vs-opendock';
const email = 'buyer@example.com';
const comparison = { appointmentsPerDay: 30, adminMinutesPerAppointment: 7, priority: 'rules' };
const context = {
  source, ctaId: 'opendock-calculator', metadata: { comparison },
  firstTouch: { utm_source: 'search' }, lastTouch: { utm_source: 'newsletter' },
};
const fields = {
  appointments_per_day: 30, minutes_per_appointment: 7,
  what_matters_most: 'A schedule that fits our loads and our operation.',
};

describe('Opendock calculator contact fields', () => {
  it.each([
    ['admin', 'Cut down on calls, emails and data entry.', 5, 1],
    ['rules', 'A schedule that fits our loads and our operation.', 30, 7],
    ['visibility', 'Keep the office and dock floor informed.', 80, 8],
    ['help', 'Help making the system work for our operation.', 200, 15],
  ] as const)('carries the %s choice through lead validation to the subscriber', (priority, label, appointmentsPerDay, adminMinutesPerAppointment) => {
    const answers = { appointmentsPerDay, adminMinutesPerAppointment, priority };
    const validated = leadContext({ ...context, metadata: { comparison: answers } }, origin);
    expect(validated.metadata).toEqual({ comparison: answers });
    const event = buildBentoEvent({ ...validated, email, event: 'Demo Subscriber' });
    expect(event.fields).toMatchObject({
      appointments_per_day: appointmentsPerDay, minutes_per_appointment: adminMinutesPerAppointment, what_matters_most: label,
    });
    expect(event.details).toMatchObject({ metadata: { comparison: answers } });
  });

  it('recognizes the comparison page with a trailing slash', () => {
    const validated = leadContext({ ...context, source: source + '/' }, origin);
    expect(buildBentoEvent({ ...validated, email, event: 'DataDocks Demo Request' }).fields).toMatchObject(fields);
  });

  it('preserves new answers and the original attribution on returning and linked work contacts', async () => {
    const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ results: 1 }));
    const client = new BentoDemoClient({ siteUuid: 'fixture', publishableKey: 'fixture', secretKey: 'fixture' }, request);
    const lead = testLead({
      context: leadContext(context, origin), preexisting: true, workEmail: email, workTarget: person(email),
    });
    await client.capture(lead);
    await client.captureWork(lead);
    const events = request.mock.calls.map(([, options]) => JSON.parse(String(options?.body)).events[0]);
    expect(events.map(event => event.email)).toEqual([lead.email, email]);
    for (const event of events) {
      expect(event.fields).toMatchObject({ ...fields, last_utm_source: 'newsletter' });
      expect(event.fields).not.toHaveProperty('utm_source');
      expect(event.details).toMatchObject({ metadata: { comparison }, first_touch: { utm_source: 'search' } });
    }
  });

  it.each([
    { appointmentsPerDay: 205 }, { appointmentsPerDay: 0 }, { appointmentsPerDay: 33 },
    { adminMinutesPerAppointment: 0 }, { adminMinutesPerAppointment: 16 },
    { adminMinutesPerAppointment: 1.5 }, { appointmentsPerDay: '30' }, { priority: 'unsupported' },
  ])('rejects invalid calculator input %j', override => {
    const answers = { ...comparison, ...override };
    expect(() => leadContext({ ...context, metadata: { comparison: answers } }, origin)).toThrow('invalid_context');
  });

  it('requires all three answers for a calculator submission', () => {
    expect(() => leadContext({ ...context, metadata: {} }, origin)).toThrow('invalid_context');
  });

  it.each([
    { ctaId: 'demo-dialog', event: 'Demo Subscriber' },
    { source: '/comparison', event: 'Demo Subscriber' },
    { event: 'demo_booked' },
  ])('keeps calculator data off unrelated forms and events %j', input => {
    const event = buildBentoEvent({ ...context, email, ...input });
    for (const field of Object.keys(fields)) expect(event.fields).not.toHaveProperty(field);
    expect(event.details).not.toHaveProperty('metadata.comparison');
  });
});
