import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rsvpSchema } from './validation.ts';
const valid = { eventId: 1, respondentName: 'Guest', attendanceStatus: 'attending', guestCount: 2 };
test('valid RSVP', () => assert.equal(rsvpSchema.safeParse(valid).success, true));
test('reject malformed RSVP', () => {
  for (const patch of [
    { eventId: 0 },
    { guestCount: -1 },
    { guestCount: 1.5 },
    { guestCount: 0 },
    { attendanceStatus: 'unknown' },
    { respondentName: ' ' },
    { token: '' },
  ])
    assert.equal(rsvpSchema.safeParse({ ...valid, ...patch }).success, false);
});
test('declined RSVP permits zero guests', () =>
  assert.equal(
    rsvpSchema.safeParse({ ...valid, attendanceStatus: 'declined', guestCount: 0 }).success,
    true
  ));
