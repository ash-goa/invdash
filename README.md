# Investigation Manager 2

A modern FIR (First Information Report) management system built with Next.js.

## 🚀 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB (via Mongoose)
- **Deployment**: Vercel

## 📁 Project Structure

```
InvManager2/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (backend)
│   ├── (auth)/           # Auth routes
│   ├── dashboard/        # Dashboard pages
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/            # React components
├── lib/                   # Utilities & helpers
├── models/                # Database models (Mongoose)
├── types/                 # TypeScript type definitions
├── hooks/                 # Custom React hooks
├── contexts/              # React contexts
├── services/              # API service functions
└── constants/             # Application constants
```

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB Atlas account (or local MongoDB)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   ```

3. **Run development server:**
```bash
npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

No separate backend hosting needed - API routes run on Vercel's serverless functions.

## 📚 Next Steps

- [ ] Set up database connection
- [ ] Create API routes
- [ ] Migrate components from old project
- [ ] Set up authentication
- [ ] Configure Tailwind with shadcn/ui
