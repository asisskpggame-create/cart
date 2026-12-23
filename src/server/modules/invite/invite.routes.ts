import { db } from '../../db/client.ts';
import { events, templates, rsvpResponses } from '../../db/schema.ts';
import { and, eq, sql, desc } from 'drizzle-orm';
import { rateLimit } from '../../middleware/rate-limit.ts';
import { rsvpSchema } from '../rsvp/validation.ts';
import { Router, type Request, type Response } from 'express';
import { inviteService } from './invite.service.ts';
import { readEventDetails, legacyEventDetails } from '../../../modules/template-engine/event-details.ts';
import { requireAdminRole, requireAuth, type AuthRequest } from '../../../middleware/auth.ts';

import { checkoutRouter } from '../payments/routes.ts';
export const inviteRouter = Router();
inviteRouter.use(checkoutRouter);
inviteRouter.get('/invite/my-cards', requireAuth, async (req: AuthRequest, res: Response) => {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const data = await db
      .select({
        id: events.id,
        slug: events.slug,
        title: events.titleFa,
        templateSlug: templates.slug,
        status: events.status,
        updated: events.updatedAt,
        responses: sql<number>`count(${rsvpResponses.id})`.mapWith(Number),
        attending:
          sql<number>`coalesce(sum(${rsvpResponses.guestCount}) filter(where ${rsvpResponses.attendanceStatus}='ATTENDING'),0)`.mapWith(
            Number
          ),
      })
      .from(events)
      .innerJoin(templates, eq(templates.id, events.templateId))
      .leftJoin(rsvpResponses, eq(rsvpResponses.eventId, events.id))
      .where(eq(events.ownerUid, req.user!.uid))
      .groupBy(events.id, templates.slug)
      .orderBy(desc(events.updatedAt), desc(events.id));
    res.json({ data });
  } catch {
    res.sendStatus(500);
  }
});
inviteRouter.get(
  '/invite/my-cards/:id/replies',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) return void res.sendStatus(400);
    try {
      const data = await db
        .select({
          id: rsvpResponses.id,
          name: rsvpResponses.guestName,
          status: rsvpResponses.attendanceStatus,
          count: rsvpResponses.guestCount,
          message: rsvpResponses.messageToHosts,
          answer: rsvpResponses.dietaryOrCustomAnswer,
        })
        .from(rsvpResponses)
        .innerJoin(events, eq(events.id, rsvpResponses.eventId))
        .where(and(eq(events.ownerUid, req.user!.uid), eq(events.id, id)))
        .orderBy(desc(rsvpResponses.id));
      res.json({ data });
    } catch {
      res.sendStatus(500);
    }
  }
);

// 1. Public Bootstrap (Landing, Marketplace, Studio Templates, Media Library)
inviteRouter.get('/invite/bootstrap', async (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    try {
      const data = await inviteService.getPublicBootstrapData();
      res.status(200).json({ success: true, data });
    } catch (dbErr) {
      console.error('Database query error in GET /invite/bootstrap:', dbErr);
      res.status(500).json({ error: 'Database query failed' });
    }
  } catch (err) {
    console.error('Request error in GET /invite/bootstrap:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Public Invitation & Tokenized Guest Greeting Resolution (Privacy-Safe)
inviteRouter.get('/invite/guest-view/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || 'royal-niavaran-1405');
    const token = typeof req.query.token === 'string' ? req.query.token : undefined;
    try {
      const result = await inviteService.getPublicInvitationBySlug(slug, token);
      if (!result) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }
      res.status(200).json({ success: true, data: result });
    } catch (dbErr) {
      console.error('Database query error in GET /invite/guest-view/:slug:', dbErr);
      res.status(500).json({ error: 'Database query failed' });
    }
  } catch (err) {
    console.error('Request error in GET /invite/guest-view/:slug:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. Submit Guest RSVP
inviteRouter.post('/invite/rsvp', rateLimit(20, 60000), async (req: Request, res: Response) => {
  try {
    const parsed = rsvpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid RSVP data' });
      return;
    }
    try {
      const created = await inviteService.submitGuestRsvp(parsed.data);
      if (!created) {
        res.status(400).json({ error: 'Invitation or guest allowance is invalid' });
        return;
      }
      res.status(201).json({ success: true, data: { id: created.id } });
    } catch (dbErr) {
      console.error('Database error in POST /invite/rsvp:', dbErr);
      res.status(500).json({ error: 'Failed to record RSVP response' });
    }
  } catch (err) {
    console.error('Request error in POST /invite/rsvp:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

inviteRouter.get(
  '/invite/studio/project/:id',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
      res.sendStatus(400);
      return;
    }
    try {
      const [project] = await db
        .select()
        .from(events)
        .where(and(eq(events.id, id), eq(events.ownerUid, req.user!.uid)))
        .limit(1);
      if (!project) {
        res.sendStatus(404);
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        success: true,
        data: {
          id,
          eventDetails: readEventDetails(JSON.parse(project.canvasStateJson).eventDetails, legacyEventDetails(project)),
          canvasStateJson: project.canvasStateJson,
          audioConfigJson: project.audioConfigJson,
          openingSceneConfigJson: project.openingSceneConfigJson,
        },
      });
    } catch {
      res.sendStatus(500);
    }
  }
);

// 4. Save Studio Project (Saves user project instance without mutating master template)
inviteRouter.post(
  '/invite/studio/save-project',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const body = req.body ?? {};
      if (!body.canvasStateJson) {
        res.status(400).json({ error: 'canvasStateJson is required' });
        return;
      }
      try {
        const saved = await inviteService.saveStudioProject(body, req.user!.uid);
        if (!saved) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
        res.status(200).json({ success: true, data: saved });
      } catch (dbErr) {
        console.error('Database error in POST /invite/studio/save-project:', dbErr);
        res.status(500).json({ error: 'Failed to save studio project' });
      }
    } catch (err) {
      console.error('Request error in POST /invite/studio/save-project:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// 5. Publish / Unpublish Invitation Event
inviteRouter.post(
  '/invite/events/:id/toggle-publish',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const eventId = Number(req.params.id || 1);
      const isPublished = Boolean(req.body?.isPublished);
      const actorEmail = req.user!.email ?? '';
      if (
        !Number.isSafeInteger(eventId) ||
        eventId < 1 ||
        typeof req.body?.isPublished !== 'boolean'
      ) {
        res.status(400).json({ error: 'Invalid publication request' });
        return;
      }
      try {
        const updated = await inviteService.toggleEventPublish(
          eventId,
          isPublished,
          actorEmail,
          req.user!.uid
        );
        if (!updated) {
          res.status(404).json({ error: 'Event not found' });
          return;
        }
        res.status(200).json({ success: true, data: updated });
      } catch (dbErr) {
        console.error('Database error in POST /invite/events/:id/toggle-publish:', dbErr);
        res.status(500).json({ error: 'Failed to update publication status' });
      }
    } catch (err) {
      console.error('Request error in POST /invite/events/:id/toggle-publish:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// 6. Admin Dashboard Full Overview (Protected by Server-Side RBAC Middleware)
inviteRouter.get(
  '/invite/admin/overview',
  requireAdminRole,
  async (_req: Request, res: Response) => {
    try {
      try {
        const overview = await inviteService.getAdminDashboardFullData();
        res.status(200).json({ success: true, data: overview });
      } catch (dbErr) {
        console.error('Database error in GET /invite/admin/overview:', dbErr);
        res.status(500).json({ error: 'Failed to load admin dashboard data' });
      }
    } catch (err) {
      console.error('Request error in GET /invite/admin/overview:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// 7. Admin Dashboard Actions with Server-Side RBAC & Audit Logging
inviteRouter.post(
  '/invite/admin/action',
  requireAdminRole,
  async (req: AuthRequest, res: Response) => {
    try {
      const actionType = String(req.body?.actionType || '');
      const payload = (req.body?.payload as Record<string, unknown>) ?? {};
      const actorEmail = req.user!.email ?? '';
      const actorRole = req.user!.uid;

      if (!actionType) {
        res.status(400).json({ error: 'actionType is required' });
        return;
      }

      try {
        const result = await inviteService.executeAdminOperation(actorEmail, actorRole, {
          actionType,
          payload,
        });
        const updatedOverview = await inviteService.getAdminDashboardFullData();
        res.status(200).json({
          success: true,
          data: {
            operationResult: result,
            overview: updatedOverview,
          },
        });
      } catch (dbErr) {
        console.error('Database error in POST /invite/admin/action:', dbErr);
        res.status(500).json({ error: 'Administrative database operation failed' });
      }
    } catch (err) {
      console.error('Request error in POST /invite/admin/action:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);
