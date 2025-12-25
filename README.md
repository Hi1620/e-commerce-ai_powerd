# ShopHub - Full-Stack E-Commerce Platform

A modern, user-friendly e-commerce web application built with Next.js, featuring AI-powered recommendations and an intelligent chatbot assistant.

## Features

### Core Functionality
- **Product Browsing**: Browse products by category (Electronics, Beauty, Home, Clothing, Shoes)
- **Advanced Filtering**: Filter by price range, rating, and sort options
- **Shopping Cart**: Add/remove items, update quantities with localStorage persistence
- **User Authentication**: Mock login/signup system
- **Checkout Flow**: Complete checkout with address management and multiple payment options
- **Order Management**: View order history with tracking and delivery estimates

### AI-Powered Features

#### 1. Personalized Product Recommendations
The platform includes an AI-style recommendation engine that suggests products based on:
- **Browsing History**: Products you've viewed
- **Cart Items**: Items currently in your cart
- **Previous Orders**: Your purchase history
- **Content-Based Filtering**: Similar products by category and price range

The recommendation algorithm uses weighted scoring:
- Cart items: Weight 5 (highest priority)
- Browsing history: Weight 3
- Order history: Weight 2

#### 2. AI Chatbot (Gemini Integration)
An intelligent shopping assistant powered by Google's Gemini AI that helps with:
- Product recommendations and queries
- Order tracking assistance
- Return and refund policy information
- General shopping guidance

**Setup Instructions:**
1. Get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add to your environment variables:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
3. The chatbot will automatically use Gemini when the key is available
4. Falls back to rule-based responses if the key is not configured

### Payment Options
- Credit/Debit Card
- UPI
- Digital Wallet
- Cash on Delivery

All payments are simulated with proper status tracking (PENDING, SUCCESS, FAILED).

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Context API
- **AI**: Google Gemini API (via Vercel AI SDK)
- **Storage**: localStorage + mock backend structure

## Getting Started

### Installation

```bash
# Install dependencies (automatic via Next.js)
# No manual npm install needed

# Add environment variable (optional for Gemini chatbot)
GEMINI_API_KEY=your_api_key_here
```

### Running the Application

The application runs automatically in the v0 preview. To deploy:

1. Click "Publish" in the top right
2. Deploy to Vercel with one click
3. Add the GEMINI_API_KEY environment variable in Vercel project settings (optional)

## Project Structure

```
├── app/
│   ├── api/chatbot/         # Gemini AI chatbot endpoint
│   ├── auth/                # Login & signup pages
│   ├── cart/                # Shopping cart
│   ├── category/[id]/       # Category pages with filters
│   ├── checkout/            # Checkout flow
│   ├── order-confirmation/  # Order success page
│   ├── product/[id]/        # Product details
│   └── profile/             # User profile & orders
├── components/
│   ├── chatbot.tsx          # AI chatbot widget
│   ├── navbar.tsx           # Main navigation
│   ├── product-card.tsx     # Product display card
│   └── recommendations-section.tsx  # AI recommendations
├── lib/
│   ├── contexts/            # React contexts (Cart, User)
│   ├── data/products.ts     # Mock product data
│   └── recommendations.ts   # AI recommendation engine
└── public/                  # Product images
```

## AI Recommendation Logic

The recommendation system uses a multi-factor approach:

1. **Similarity Calculation**: Finds products in the same category with similar price points
2. **Behavior Tracking**: Monitors browsing, cart, and purchase history
3. **Weighted Scoring**: Prioritizes cart items > browsing > orders
4. **Fallback**: Shows trending products (4.5+ rating) if insufficient data

Example usage:
```typescript
const recommendations = recommendationEngine.getRecommendations(
  userId,
  browsingHistory,
  cartItems,
  orderHistory,
  limit
)
```

## Mock Data

The application includes comprehensive mock data:
- 23+ products across 7 categories
- Each product includes: name, price, rating, stock, description, brand, image, delivery time
- Images generated automatically via URL queries

## User Experience Features

- **Responsive Design**: Mobile-first approach, works on all screen sizes
- **Real-time Updates**: Cart updates instantly across components
- **Loading States**: Skeleton screens and spinners for better UX
- **Toast Notifications**: User feedback for actions
- **Persistent Cart**: Cart saved to localStorage
- **Delivery Estimates**: 3-7 day delivery calculation
- **Order Tracking**: Visual order status display

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Optional | Google Gemini API key for AI chatbot |

Without the API key, the chatbot will use fallback rule-based responses.

## Notes

- All authentication is mocked (no real backend)
- Payments are simulated (no actual transactions)
- Product data is stored in memory (resets on reload)
- User data persists via localStorage
- Production-ready structure for easy backend integration

## Future Enhancements

- Real database integration (Supabase/Neon)
- Actual payment processing (Stripe)
- Email notifications
- Product reviews and ratings
- Wishlist functionality
- Advanced search with filters
- Social login (OAuth)

---

Built with Next.js and powered by AI for a modern shopping experience.
