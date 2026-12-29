import { z } from 'zod';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;
const ROOM_CODE_RE = /^[A-Za-z0-9]{6}$/;
const SESSION_TOKEN_RE = /^[a-fA-F0-9]{32,128}$/;
const WS_TICKET_RE = /^[A-Za-z0-9_-]{24,128}$/;

export const avatarIdSchema = z.enum([
  'explorer',
  'inventor',
  'artist',
  'scientist',
  'chrononaut',
  'detective',
]);

export const editionSchema = z.enum(['classic', 'manga']);

export const roomCodeParamSchema = z
  .string()
  .trim()
  .regex(ROOM_CODE_RE, 'El código de sala debe tener 6 caracteres alfanuméricos.')
  .transform((s) => s.toUpperCase());

export const createRoomBodySchema = z
  .object({
    nickname: z.string().trim().min(2).max(24),
    avatarId: avatarIdSchema.optional().default('explorer'),
    edition: editionSchema.optional().default('classic'),
  })
  .strict();

export const joinRoomBodySchema = z
  .object({
    nickname: z.string().trim().min(2).max(24),
    avatarId: avatarIdSchema.optional().default('explorer'),
  })
  .strict();

export const sessionBodySchema = z
  .object({
    playerId: z.string().trim().regex(SAFE_ID_RE),
    sessionToken: z.string().trim().regex(SESSION_TOKEN_RE),
  })
  .strict();

export const updateProfileBodySchema = z
  .object({
    nickname: z.string().trim().min(2).max(24),
    avatarId: avatarIdSchema,
  })
  .strict();

export const actionIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9_.:-]+$/, 'actionId inválido.');

export const cardIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/, 'cardId inválido.');

export const clientWSMessageSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('AUTH_ROOM'),
      roomCode: roomCodeParamSchema,
      wsTicket: z.string().trim().regex(WS_TICKET_RE).optional(),
      playerId: z.string().trim().regex(SAFE_ID_RE).optional(),
      sessionToken: z.string().trim().regex(SESSION_TOKEN_RE).optional(),
    })
    .strict(),
  z
    .object({
      type: z.literal('SET_READY'),
      ready: z.boolean(),
    })
    .strict(),
  z
    .object({
      type: z.literal('SET_STARTING_PLAYER'),
      targetPlayerId: z.string().trim().regex(SAFE_ID_RE),
    })
    .strict(),
  z
    .object({
      type: z.literal('START_GAME'),
      actionId: actionIdSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal('PLAY_CARD'),
      cardId: cardIdSchema,
      insertIndex: z.number().int().min(0).max(120),
      actionId: actionIdSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal('REMATCH'),
      actionId: actionIdSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal('LEAVE_ROOM'),
    })
    .strict(),
  z
    .object({
      type: z.literal('PING'),
    })
    .strict(),
]);

export type ValidatedClientWSMessage = z.infer<typeof clientWSMessageSchema>;
