import { expect, test } from '@playwright/test'
import axios, { AxiosError } from 'axios'
import type { NextApiRequest, NextApiResponse } from 'next'
import getFavicon from '../lib/getFavicon'
import getQuote from '../lib/getQuote'

const call = async (
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
  query = {}
) => {
  const out = { status: 200, body: undefined as unknown }
  const res = {
    setHeader: () => res,
    status: (code: number) => {
      out.status = code
      return res
    },
    send: (body: unknown) => void (out.body = body),
    json: (body: unknown) => void (out.body = body),
  }
  await handler({ query } as NextApiRequest, res as unknown as NextApiResponse)
  return out
}

const originalGet = axios.get
const mockGet = (fn: (url: string) => unknown) => {
  const hosts: string[] = []
  axios.get = (async (url: string) => {
    hosts.push(new URL(url).host)
    return { data: fn(url) }
  }) as typeof axios.get
  return hosts
}

test.describe('接口逻辑', () => {
  test.describe.configure({ mode: 'serial' })
  test.afterEach(() => {
    axios.get = originalGet
  })

  const domain = 'https://foo.com/path'

  test('图标优先用 gstatic', async () => {
    const hosts = mockGet(() => Buffer.from('icon'))
    const { status, body } = await call(getFavicon, { domain })
    expect(status).toBe(200)
    expect(String(body)).toBe('icon')
    expect(hosts).toEqual(['t0.gstatic.cn'])
  })

  test('gstatic 失败时退回 DuckDuckGo', async () => {
    const hosts = mockGet((url) => {
      if (url.includes('gstatic')) throw Error('down')
      return Buffer.from(url)
    })
    const { status, body } = await call(getFavicon, { domain })
    expect(status).toBe(200)
    expect(String(body)).toBe('https://icons.duckduckgo.com/ip3/foo.com.ico')
    expect(hosts).toEqual(['t0.gstatic.cn', 'icons.duckduckgo.com'])
  })

  test('两个来源都失败返回 404', async () => {
    mockGet(() => {
      throw Error('down')
    })
    expect((await call(getFavicon, { domain })).status).toBe(404)
  })

  test('域名缺失或非法时不发请求', async () => {
    const hosts = mockGet(() => Buffer.from('icon'))
    expect((await call(getFavicon)).status).toBe(404)
    expect((await call(getFavicon, { domain: 'nope' })).status).toBe(404)
    expect(hosts).toEqual([])
  })

  test('名言原样返回', async () => {
    mockGet(() => ({ content: 'hi' }))
    expect(await call(getQuote)).toEqual({
      status: 200,
      body: { content: 'hi' },
    })
  })

  test('名言上游出错时透传状态码，无响应时返回 500', async () => {
    mockGet(() => {
      const error = new AxiosError('bad')
      error.status = 503
      throw error
    })
    expect((await call(getQuote)).status).toBe(503)
    mockGet(() => {
      throw new AxiosError('network')
    })
    expect((await call(getQuote)).status).toBe(500)
  })
})

test('接口只接受 GET', async ({ request }) => {
  expect((await request.post('/api/quote')).status()).toBe(400)
  expect((await request.post('/api/favicon')).status()).toBe(400)
})
