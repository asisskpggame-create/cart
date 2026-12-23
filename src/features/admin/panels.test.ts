import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { AdminOverviewData, ExecuteAdminAction } from './admin-types.ts';
import { ADMIN_MODULES } from './admin-types.ts';
import { AnalyticsPanel } from './panels/AnalyticsPanel.tsx';
import { TemplatesPanel } from './panels/TemplatesPanel.tsx';
import { CategoriesPanel } from './panels/CategoriesPanel.tsx';
import { VersionsPanel } from './panels/VersionsPanel.tsx';
import { MediaLibraryPanel } from './panels/MediaLibraryPanel.tsx';
import { UsersPanel } from './panels/UsersPanel.tsx';
import { OrdersPanel } from './panels/OrdersPanel.tsx';
import { SubscriptionsPanel } from './panels/SubscriptionsPanel.tsx';
import { CouponsPanel } from './panels/CouponsPanel.tsx';
import { GuestsPanel } from './panels/GuestsPanel.tsx';
import { SettingsPanel } from './panels/SettingsPanel.tsx';

const EMPTY_OVERVIEW: AdminOverviewData = {
  analytics: {
    totalRevenueToman: 0,
    totalOrdersCount: 0,
    publishedTemplatesCount: 3,
    totalTemplatesCount: 5,
    activeUsersCount: 0,
    activeSubscriptionsCount: 0,
    totalGuestsCount: 0,
    totalRsvpResponsesCount: 0,
    totalAttendingHeadcount: 0,
  },
  users: [],
  categories: [],
  templates: [],
  templateVersions: [],
  mediaAssets: [],
  guests: [],
  invitationTokens: [],
  rsvpResponses: [],
  orders: [],
  subscriptions: [],
  coupons: [],
  settings: [],
  auditLogs: [],
};

const noopAction: ExecuteAdminAction = async () => {};
const props = { overview: EMPTY_OVERVIEW, executeAdminAction: noopAction };

const render = (component: ComponentType<never>, extra: object = {}) =>
  renderToStaticMarkup(createElement(component as ComponentType<object>, { ...props, ...extra }));

test('every admin panel renders with an empty overview (empty states, no crash)', () => {
  const panels: Array<[string, ComponentType<never>, object?]> = [
    ['analytics', AnalyticsPanel],
    ['templates', TemplatesPanel],
    ['categories', CategoriesPanel],
    ['versions', VersionsPanel],
    ['media', MediaLibraryPanel, { module: 'assets' }],
    ['users', UsersPanel],
    ['orders', OrdersPanel],
    ['subscriptions', SubscriptionsPanel],
    ['coupons', CouponsPanel],
    ['guests', GuestsPanel],
    ['settings', SettingsPanel],
  ];
  for (const [name, component, extra] of panels) {
    const html = render(component, extra);
    assert.ok(html.length > 100, `${name} panel rendered (almost) nothing`);
  }
});

test('analytics panel shows published/total template counts from the overview', () => {
  assert.ok(render(AnalyticsPanel).includes('3 از 5'));
});

test('media library panel title follows the selected module', () => {
  assert.ok(render(MediaLibraryPanel, { module: 'music' }).includes('۶.'));
  assert.ok(render(MediaLibraryPanel, { module: 'fonts' }).includes('۸.'));
});

test('admin catalog keeps its 14 modules with unique ids', () => {
  assert.equal(ADMIN_MODULES.length, 14);
  assert.equal(new Set(ADMIN_MODULES.map((m) => m.id)).size, 14);
});
