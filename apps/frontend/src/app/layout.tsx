import { Inter, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './global.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono  = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}