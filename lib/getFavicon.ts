import type { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios'

const TIMEOUT = 3000

// 自托管在大陆，DuckDuckGo 和 google.com 都连不上，所以优先用 Google 的国内域名。
// 不直接抓目标站的 /favicon.ico：接口是公开的，会变成 SSRF 入口。
const sources = [
  (domain: string) =>
    `https://t0.gstatic.cn/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=64&url=${encodeURIComponent(`https://${domain}`)}`,
  (domain: string) => `https://icons.duckduckgo.com/ip3/${domain}.ico`,
]

const fetchIcon = async (domain: string) => {
  for (const getUrl of sources) {
    try {
      const { data } = await axios.get<ArrayBuffer>(getUrl(domain), {
        responseType: 'arraybuffer',
        // timeout 不保证覆盖建立连接的阶段，signal 才是总时限
        signal: AbortSignal.timeout(TIMEOUT),
      })
      return Buffer.from(data)
    } catch {
      continue
    }
  }
  throw Error('favicon not found')
}

export default async function getFavicon(
  req: NextApiRequest,
  res: NextApiResponse<unknown>
) {
  try {
    const { query } = req
    if (typeof query.domain !== 'string') throw Error('domain is nil')
    const domain = new URL(query.domain).hostname
    const icon = await fetchIcon(domain)
    res.setHeader('Content-Type', 'image/jpeg').send(icon)
  } catch (e) {
    res.status(404).send(null)
  }
}
