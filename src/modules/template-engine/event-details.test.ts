import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_EVENT, readEventDetails, legacyEventDetails, visibleEventFields, personalizedTitle } from './event-details.ts';

test('typed details stay exactly the same in draft, preview and published display', () => {
  const details = {hostNames:'آوا و نوید', eventDateDisplay:'جمعه ۲۸ مرداد، ساعت ۲۰:۳۰', venueName:'باغ سپید', venueAddress:'خیابان بهار'};
  const saved = JSON.parse(JSON.stringify({eventDetails:details}));
  assert.deepEqual(readEventDetails(saved.eventDetails),details);
  assert.deepEqual(visibleEventFields(readEventDetails(saved.eventDetails)).map(f=>f.value),Object.values(details));
  assert.equal(personalizedTitle('رز دولنگه'),'رز دولنگه — نسخه شخصی‌سازی‌شده');
});
test('legacy columns are fallback only; blank user input never shows sample dates or addresses', () => {
  const legacy = legacyEventDetails({hostsHeadlineFa:'قدیمی',eventDateJalali:'شنبه',eventTimeText:'۱۹:۳۰',venueTitleFa:'قدیمی',venueAddressFa:'قدیمی'});
  assert.equal(legacy.eventDateDisplay,'شنبه — ۱۹:۳۰');
  assert.equal(legacyEventDetails({eventDateJalali:'شنبه ساعت ۲۰',eventTimeText:''}).eventDateDisplay,'شنبه ساعت ۲۰');
  assert.deepEqual(readEventDetails(EMPTY_EVENT,legacy),EMPTY_EVENT);
  assert.deepEqual(visibleEventFields(EMPTY_EVENT),[]);
  assert.equal(readEventDetails({eventDateDisplay:'جمعه ساعت ۲۱'},legacy).eventDateDisplay,'جمعه ساعت ۲۱');
  assert.deepEqual(readEventDetails(null,legacy),legacy);
});
