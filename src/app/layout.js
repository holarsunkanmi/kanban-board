import '@fontsource-variable/inter'
import './globals.css'
import StoreProvider from '@/store/StoreProvider'
import { themeScript } from '@/lib/themeScript'

export const metadata = {
  title: 'Taskflow | Accessible Kanban Board',
  description: 'Taskflow: an accessible, responsive Kanban board with keyboard drag and drop, filters and dark mode.',
  icons: { icon: '/favicon.svg' },
}

export const viewport = {
  themeColor: '#4f46e5',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript('kanban-board:theme') }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  )
}
