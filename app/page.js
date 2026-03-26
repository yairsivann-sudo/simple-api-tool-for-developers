'use client';

import { useState } from 'react';
import Link from 'next/link';

const features = [
  {
    title: 'API Testing Made Simple',
    description: 'Test REST APIs with an intuitive interface. No complex setup required.',
    icon: '🚀'
  },
  {
    title: 'Real-time Response Analysis',
    description: 'Instantly analyze API responses with syntax highlighting and formatting.',
    icon: '⚡'
  },
  {
    title: 'Project Organization',
    description: 'Organize your API tests into projects for better workflow management.',
    icon: '📁'
  },
  {
    title: 'Export & Share',
    description: 'Export test results and share API documentation with your team.',
    icon: '📤'
  },
  {
    title: 'Authentication Support',
    description: 'Test APIs with various authentication methods including Bearer tokens.',
    icon: '🔐'
  },
  {
    title: 'Environment Variables',
    description: 'Manage different environments with dynamic variable substitution.',
    icon: '⚙️'
  }
];

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Full Stack Developer',
    content: 'This tool simplified our API testing workflow. We can now test and document APIs 10x faster.',
    avatar: '👩‍💻'
  },
  {
    name: 'Mike Rodriguez',
    role: 'Backend Engineer',
    content: 'Perfect for debugging API issues. The real-time analysis saved us hours of development time.',
    avatar: '👨‍💻'
  },
  {
    name: 'Alex Kim',
    role: 'DevOps Engineer',
    content: 'Great for monitoring API endpoints. The project organization feature is exactly what we needed.',
    avatar: '👨‍🔧'
  }
];

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: 'price_1234567890', // This would be your actual Stripe price ID
        }),
      });

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">APITester</h1>
            </div>
            <nav className="flex items-center space-x-8">
              <Link href="#features" className="text-gray-600 hover:text-gray-900 transition-colors">
                Features
              </Link>
              <Link href="#pricing" className="text-gray-600 hover:text-gray-900 transition-colors">
                Pricing
              </Link>
              <Link href="/dashboard" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Get Started
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
              API Testing
              <span className="text-blue-600"> Made Simple</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Test, debug, and document your APIs with ease. A powerful yet simple tool designed for developers who value efficiency.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/dashboard"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Try Free Demo
              </Link>
              <button
                onClick={handleSubscribe}
                disabled={isLoading}
                className="bg-white text-blue-600 border-2 border-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : 'Start Free Trial'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to test APIs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From simple GET requests to complex authentication flows, we've got you covered.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-gray-600">
              One plan, unlimited testing. No hidden fees or surprises.
            </p>
          </div>
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-blue-600">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Pro Plan</h3>
                <div className="text-5xl font-bold text-gray-900 mb-2">
                  $9
                  <span className="text-lg text-gray-600 font-normal">/month</span>
                </div>
                <p className="text-gray-600">Everything you need to test APIs professionally</p>
              </div>
              <ul className="space-y-4 mb-8">
                {[
                  'Unlimited API tests',
                  'Project organization',
                  'Export test results',
                  'Authentication support',
                  'Environment variables',
                  'Team collaboration',
                  'Priority support'
                ].map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <svg className="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <button
                onClick={handleSubscribe}
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : 'Start 14-Day Free Trial'}
              </button>
              <p className="text-center text-sm text-gray-600 mt-4">
                Cancel anytime. No questions asked.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Loved by developers worldwide
            </h2>
            <p className="text-xl text-gray-600">
              See what developers are saying about APITester
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 p-6 rounded-lg">
                <p className="text-gray-600 mb-4 italic">"{testimonial.content}"</p>
                <div className="flex items-center">
                  <div className="text-2xl mr-3">{testimonial.avatar}</div>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-bold mb-4">APITester</h3>
              <p className="text-gray-400 mb-4">
                The simple and powerful API testing tool for developers.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 APITester. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}