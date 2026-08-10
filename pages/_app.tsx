import Head from 'next/head'
import type { AppProps } from 'next/app'
import '../styles/globals.css'
import { SpeedInsights } from '@vercel/speed-insights/next'

const icpNumber = process.env.NEXT_PUBLIC_ICP_NUMBER

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Nav Home</title>
      </Head>
      <div className="flex min-h-dvh flex-col">
        <main className="font-main flex grow flex-col">
          <Component {...pageProps} />
        </main>
        {icpNumber && (
          <footer className="pb-4 text-center text-xs text-gray-600 dark:text-gray-400">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-gray-800 dark:hover:text-gray-200"
            >
              {icpNumber}
            </a>
          </footer>
        )}
      </div>
      <SpeedInsights />
    </>
  )
}
