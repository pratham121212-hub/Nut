import { AuthProvider } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import './globals.css'

export const metadata = {
  title: 'Nut',
  description: 'Nut',
}

export default function RootLayout({ children }: any) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}