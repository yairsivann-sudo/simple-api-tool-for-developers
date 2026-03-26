import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'API Dev Tools - Simple Testing & Documentation',
  description: 'Professional API testing and documentation tools for developers. Test endpoints, generate docs, and manage your APIs efficiently.',
  keywords: 'API testing, API documentation, developer tools, REST API, API management',
  authors: [{ name: 'API Dev Tools' }],
  openGraph: {
    title: 'API Dev Tools - Simple Testing & Documentation',
    description: 'Professional API testing and documentation tools for developers',
    type: 'website',
    url: 'https://api-dev-tools.vercel.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'API Dev Tools',
    description: 'Professional API testing and documentation tools for developers',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'GA_MEASUREMENT_ID');
            `,
          }}
        />
      </head>
      <body className={`${inter.className} h-full bg-gray-50`}>
        <div className="min-h-full">
          <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <h1 className="text-xl font-bold text-gray-900">
                      <a href="/" className="hover:text-blue-600 transition-colors">
                        API Dev Tools
                      </a>
                    </h1>
                  </div>
                  <div className="hidden md:ml-6 md:flex md:space-x-8">
                    <a
                      href="/"
                      className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      Home
                    </a>
                    <a
                      href="/dashboard"
                      className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      Dashboard
                    </a>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <a
                    href="/dashboard"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Get Started - $9/mo
                  </a>
                </div>
              </div>
            </div>
          </nav>
          
          <main className="flex-1">
            {children}
          </main>
          
          <footer className="bg-white border-t border-gray-200 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">API Dev Tools</h3>
                  <p className="text-gray-600 text-sm">
                    Professional API testing and documentation tools for developers.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Product</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>
                      <a href="/dashboard" className="hover:text-gray-900 transition-colors">
                        Dashboard
                      </a>
                    </li>
                    <li>
                      <a href="/#features" className="hover:text-gray-900 transition-colors">
                        Features
                      </a>
                    </li>
                    <li>
                      <a href="/#pricing" className="hover:text-gray-900 transition-colors">
                        Pricing
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Legal</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>
                      <a href="/privacy" className="hover:text-gray-900 transition-colors">
                        Privacy Policy
                      </a>
                    </li>
                    <li>
                      <a href="/terms" className="hover:text-gray-900 transition-colors">
                        Terms of Service
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-gray-200 mt-8 pt-6">
                <p className="text-center text-sm text-gray-500">
                  © {new Date().getFullYear()} API Dev Tools. All rights reserved.
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}