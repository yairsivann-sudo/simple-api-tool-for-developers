# Simple API Tool for Developers

A powerful yet simple API testing and management tool built for developers. Test endpoints, manage projects, and monitor API performance all in one place.

## Features

- 🚀 Quick API endpoint testing
- 📁 Project organization and management
- 📊 Request/response history
- 🔒 Secure authentication
- 💳 Stripe-powered subscriptions ($9/month)
- 📱 Responsive design
- 🎨 Clean, developer-focused UI

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: SQLite
- **Payment**: Stripe
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm or yarn
- Stripe account (for payments)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd simple-api-tool-for-developers
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Database (SQLite file will be created automatically)
DATABASE_URL=./database.db

# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Initialize the database:
```bash
npm run db:init
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|---------|
| `STRIPE_SECRET_KEY` | Stripe secret key for server-side operations | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook endpoint secret | Yes |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key for client-side | Yes |
| `DATABASE_URL` | SQLite database file path | No (defaults to ./database.db) |
| `NEXT_PUBLIC_APP_URL` | Application base URL | No (defaults to localhost:3000) |

## Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Stripe dashboard
3. Create a product with $9/month recurring pricing
4. Set up webhook endpoint: `https://yourdomain.com/api/webhook/stripe`
5. Enable these webhook events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

## Database Schema

The app uses SQLite with these main tables:

- `users` - User accounts and subscription status
- `projects` - API project organization
- `api_tests` - Stored API test configurations
- `test_history` - API test execution history

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Other Platforms

- **Netlify**: Use `npm run build && npm run export` for static export
- **Railway**: Connect GitHub repo and set environment variables
- **Render**: Use Node.js service with build command `npm run build`

## API Endpoints

- `GET /api/test-endpoint` - Test endpoint for API testing
- `POST /api/projects` - Create/manage projects
- `POST /api/webhook/stripe` - Stripe webhook handler

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Format code
npm run format
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   ├── privacy/           # Privacy policy
│   ├── terms/             # Terms of service
│   ├── layout.js          # Root layout
│   ├── page.js            # Home page
│   └── globals.css        # Global styles
├── components/            # React components
├── lib/                   # Utility libraries
├── public/                # Static assets
└── database.db           # SQLite database
```

## Features

### API Testing
- Support for GET, POST, PUT, DELETE methods
- Custom headers and request body
- Response time tracking
- Status code validation
- JSON/XML response formatting

### Project Management
- Organize API tests into projects
- Share projects with team members
- Export/import project configurations
- Test history and analytics

### Subscription Management
- $9/month subscription via Stripe
- Automatic billing and invoicing
- Subscription status tracking
- Grace period handling

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@yourdomain.com or create an issue on GitHub.

## Roadmap

- [ ] API documentation generator
- [ ] Team collaboration features
- [ ] API monitoring and alerts
- [ ] Custom webhook testing
- [ ] Integration with popular APIs
- [ ] Mobile app companion

---

Built with ❤️ by developers, for developers.