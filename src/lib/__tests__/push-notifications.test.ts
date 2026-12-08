/**
 * @jest-environment node
 */
import { createECDH, randomBytes } from 'node:crypto'
import { EventEmitter } from 'node:events'
import https from 'node:https'
import { generateVAPIDKeys } from 'web-push'
import prisma from '@/lib/db'
import {
  getVapidPublicKey,
  isWithinQuietHours,
  sendAchievementNotification,
  sendCommunityReplyNotification,
  sendCourseUpdateNotification,
  sendNotificationToUser,
  sendPushNotification,
  sendStreakReminder,
  sendWeeklyProgressNotification,
} from '@/lib/push-notifications'

// The real web-push runs here: only the database and the socket are replaced,
// so a change in the package's exports or request shape fails this test.
jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: {
    user: { findUnique: jest.fn() },
    pushSubscription: { deleteMany: jest.fn() },
  },
}))

const findUser = prisma.user.findUnique as jest.Mock
const deleteSubscriptions = prisma.pushSubscription.deleteMany as jest.Mock

const browserKeys = createECDH('prime256v1')
browserKeys.generateKeys()
const subscription = {
  endpoint: 'https://push.example.test/send/abc',
  p256dh: browserKeys.getPublicKey().toString('base64url'),
  auth: randomBytes(16).toString('base64url'),
}

function respondWith(statusCode: number) {
  return jest.spyOn(https, 'request').mockImplementation(((_options: unknown, onResponse: (res: EventEmitter) => void) => {
    const request = Object.assign(new EventEmitter(), {
      write: jest.fn(),
      end: () => {
        const response = Object.assign(new EventEmitter(), { statusCode, headers: {} })
        onResponse(response)
        response.emit('end')
      },
    })
    return request
  }) as unknown as typeof https.request)
}

const allOn = {
  streakReminders: true,
  courseUpdates: true,
  achievementAlerts: true,
  weeklyProgress: true,
  communityReplies: true,
  marketingEmails: true,
  quietHoursStart: null,
  quietHoursEnd: null,
}

afterEach(() => {
  jest.restoreAllMocks()
  jest.useRealTimers()
  findUser.mockReset()
  deleteSubscriptions.mockReset()
})

test('without VAPID keys nothing is sent and the caller is told why', async () => {
  delete process.env.VAPID_PUBLIC_KEY
  delete process.env.VAPID_PRIVATE_KEY
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  const request = respondWith(201)

  expect(getVapidPublicKey()).toBeNull()
  await expect(sendPushNotification(subscription, { title: 'Hi', body: 'There' })).resolves.toEqual({
    success: false,
    error: 'Push notifications not configured',
  })
  expect(warn).toHaveBeenCalled()
  expect(request).not.toHaveBeenCalled()
})

describe('with VAPID keys', () => {
  beforeAll(() => {
    const vapid = generateVAPIDKeys()
    process.env.VAPID_PUBLIC_KEY = vapid.publicKey
    process.env.VAPID_PRIVATE_KEY = vapid.privateKey
  })

  test('sendPushNotification signs and posts an encrypted message to the endpoint', async () => {
    const request = respondWith(201)

    await expect(sendPushNotification(subscription, { title: 'Hi', body: 'There' })).resolves.toEqual({ success: true })

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        hostname: 'push.example.test',
        path: '/send/abc',
        method: 'POST',
        headers: expect.objectContaining({
          TTL: 86400,
          Urgency: 'normal',
          Authorization: expect.stringMatching(/^vapid t=.+, k=.+/),
        }),
      }),
      expect.any(Function)
    )
  })

  test.each([404, 410])('sendPushNotification reports a %i as an expired subscription', async (statusCode) => {
    respondWith(statusCode)

    await expect(sendPushNotification(subscription, { title: 'Hi', body: 'There' })).resolves.toEqual({
      success: false,
      error: 'Subscription expired or invalid',
    })
  })

  test('sendPushNotification passes on any other push service failure', async () => {
    respondWith(500)

    await expect(sendPushNotification(subscription, { title: 'Hi', body: 'There' })).resolves.toEqual({
      success: false,
      error: 'Received unexpected response code',
    })
  })

  test('getVapidPublicKey returns the configured key', () => {
    expect(getVapidPublicKey()).toBe(process.env.VAPID_PUBLIC_KEY)
  })

  test('a user with no subscriptions, or no such user, gets nothing', async () => {
    const request = respondWith(201)

    findUser.mockResolvedValueOnce(null)
    await expect(sendNotificationToUser('u1', { title: 'Hi', body: 'There' })).resolves.toEqual({ sent: false, count: 0 })

    findUser.mockResolvedValueOnce({ pushSubscriptions: [], notificationPreference: null })
    await expect(sendNotificationToUser('u1', { title: 'Hi', body: 'There' })).resolves.toEqual({ sent: false, count: 0 })

    expect(request).not.toHaveBeenCalled()
  })

  test.each([
    ['streak_reminder', 'streakReminders'],
    ['course_update', 'courseUpdates'],
    ['achievement', 'achievementAlerts'],
    ['weekly_progress', 'weeklyProgress'],
    ['community_reply', 'communityReplies'],
    ['marketing', 'marketingEmails'],
  ] as const)('a %s is not sent when the user turned %s off', async (type, preference) => {
    const request = respondWith(201)
    findUser.mockResolvedValue({
      pushSubscriptions: [subscription],
      notificationPreference: { ...allOn, [preference]: false },
    })

    await expect(sendNotificationToUser('u1', { title: 'Hi', body: 'There' }, type)).resolves.toEqual({ sent: false, count: 0 })
    expect(request).not.toHaveBeenCalled()
  })

  test('a system notification ignores the per-type switches but not quiet hours', async () => {
    const request = respondWith(201)
    const everythingOff = Object.fromEntries(Object.keys(allOn).map((key) => [key, key.startsWith('quiet') ? null : false]))

    findUser.mockResolvedValueOnce({ pushSubscriptions: [subscription], notificationPreference: everythingOff })
    await expect(sendNotificationToUser('u1', { title: 'Hi', body: 'There' })).resolves.toEqual({ sent: true, count: 1 })

    findUser.mockResolvedValueOnce({
      pushSubscriptions: [subscription],
      notificationPreference: { ...allOn, quietHoursStart: 0, quietHoursEnd: 24 },
    })
    await expect(sendNotificationToUser('u1', { title: 'Hi', body: 'There' })).resolves.toEqual({ sent: false, count: 0 })

    expect(request).toHaveBeenCalledTimes(1)
  })

  test('expired subscriptions are deleted, and only those', async () => {
    const gone = { ...subscription, endpoint: 'https://push.example.test/send/gone' }
    const broken = { ...subscription, endpoint: 'https://push.example.test/send/broken' }
    jest.spyOn(https, 'request').mockImplementation(((options: { path: string }, onResponse: (res: EventEmitter) => void) =>
      Object.assign(new EventEmitter(), {
        write: jest.fn(),
        end: () => {
          const statusCode = options.path.endsWith('gone') ? 410 : options.path.endsWith('broken') ? 500 : 201
          const response = Object.assign(new EventEmitter(), { statusCode, headers: {} })
          onResponse(response)
          response.emit('end')
        },
      })) as unknown as typeof https.request)
    findUser.mockResolvedValue({ pushSubscriptions: [subscription, gone, broken], notificationPreference: null })

    await expect(sendNotificationToUser('u1', { title: 'Hi', body: 'There' })).resolves.toEqual({ sent: true, count: 1 })
    expect(deleteSubscriptions).toHaveBeenCalledWith({ where: { endpoint: { in: [gone.endpoint] } } })
  })

  test('each template reaches the user under its own notification type', async () => {
    const request = respondWith(201)
    findUser.mockResolvedValue({ pushSubscriptions: [subscription], notificationPreference: allOn })
    const sent = { sent: true, count: 1 }

    await expect(sendStreakReminder('u1', 3)).resolves.toEqual(sent)
    await expect(sendStreakReminder('u1', 0)).resolves.toEqual(sent)
    await expect(sendAchievementNotification('u1', 'First lesson', '')).resolves.toEqual(sent)
    await expect(sendCourseUpdateNotification('u1', 'SQL', 'New lesson', 'c1')).resolves.toEqual(sent)
    await expect(sendWeeklyProgressNotification('u1', 2, 75)).resolves.toEqual(sent)
    await expect(sendWeeklyProgressNotification('u1', 1, 20)).resolves.toEqual(sent)
    await expect(sendWeeklyProgressNotification('u1', 0, 0)).resolves.toEqual(sent)
    await expect(sendCommunityReplyNotification('u1', 'Ada', 'x'.repeat(60), 'd1')).resolves.toEqual(sent)
    await expect(sendCommunityReplyNotification('u1', 'Ada', 'short', 'd1')).resolves.toEqual(sent)

    expect(request).toHaveBeenCalledTimes(9)
  })
})

describe('isWithinQuietHours', () => {
  const at = (hour: number) => jest.useFakeTimers({ now: new Date(2026, 0, 15, hour, 30) })

  test('is never true without both hours set', () => {
    expect(isWithinQuietHours({ quietHoursStart: null, quietHoursEnd: 7 })).toBe(false)
    expect(isWithinQuietHours({ quietHoursStart: 22, quietHoursEnd: null })).toBe(false)
  })

  test.each([
    [10, 14, 9, false],
    [10, 14, 10, true],
    [10, 14, 13, true],
    [10, 14, 14, false],
    [22, 7, 21, false],
    [22, 7, 22, true],
    [22, 7, 3, true],
    [22, 7, 7, false],
  ])('%i to %i at %i:30 is %s', (quietHoursStart, quietHoursEnd, hour, expected) => {
    at(hour)
    expect(isWithinQuietHours({ quietHoursStart, quietHoursEnd })).toBe(expected)
  })
})
