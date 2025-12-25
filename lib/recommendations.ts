import type { Product } from "./data/products"
import { products } from "./data/products"

interface RecommendationEngine {
  getRecommendations(
    userId?: string,
    browsingHistory?: string[],
    cartItems?: string[],
    orderHistory?: string[],
    limit?: number,
  ): Product[]
}

class AIRecommendationEngine implements RecommendationEngine {
  // Content-based filtering: Find similar products based on category and price range
  private findSimilarProducts(productId: string, limit = 5): Product[] {
    const product = products.find((p) => p.id === productId)
    if (!product) return []

    // Filter by same category
    const sameCategoryProducts = products.filter((p) => p.category === product.category && p.id !== productId)

    // Sort by price similarity (closer price = higher score)
    const sortedByPrice = sameCategoryProducts.sort((a, b) => {
      const aDiff = Math.abs(a.price - product.price)
      const bDiff = Math.abs(b.price - product.price)
      return aDiff - bDiff
    })

    return sortedByPrice.slice(0, limit)
  }

  // Get personalized recommendations based on user behavior
  getRecommendations(
    userId?: string,
    browsingHistory: string[] = [],
    cartItems: string[] = [],
    orderHistory: string[] = [],
    limit = 6,
  ): Product[] {
    const recommendationScores = new Map<string, number>()

    // Score products based on browsing history (weight: 3)
    browsingHistory.slice(0, 10).forEach((productId) => {
      const similarProducts = this.findSimilarProducts(productId, 10)
      similarProducts.forEach((product, index) => {
        const score = recommendationScores.get(product.id) || 0
        // Higher score for more similar products (first result gets more points)
        recommendationScores.set(product.id, score + (3 * (10 - index)) / 10)
      })
    })

    // Score products based on cart items (weight: 5)
    cartItems.forEach((productId) => {
      const similarProducts = this.findSimilarProducts(productId, 10)
      similarProducts.forEach((product, index) => {
        const score = recommendationScores.get(product.id) || 0
        recommendationScores.set(product.id, score + (5 * (10 - index)) / 10)
      })
    })

    // Score products based on order history (weight: 2)
    orderHistory.slice(0, 20).forEach((productId) => {
      const similarProducts = this.findSimilarProducts(productId, 10)
      similarProducts.forEach((product, index) => {
        const score = recommendationScores.get(product.id) || 0
        recommendationScores.set(product.id, score + (2 * (10 - index)) / 10)
      })
    })

    // Add trending/popular products if we don't have enough recommendations
    if (recommendationScores.size < limit) {
      const trendingProducts = products
        .filter((p) => p.rating >= 4.5)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, limit)

      trendingProducts.forEach((product) => {
        if (!recommendationScores.has(product.id)) {
          recommendationScores.set(product.id, 1)
        }
      })
    }

    // Convert to array and sort by score
    const sortedRecommendations = Array.from(recommendationScores.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([productId]) => products.find((p) => p.id === productId))
      .filter((p): p is Product => p !== undefined)
      .slice(0, limit)

    return sortedRecommendations
  }

  // Get recommendations based on a specific product (for product detail pages)
  getProductRecommendations(productId: string, limit = 4): Product[] {
    return this.findSimilarProducts(productId, limit)
  }

  // Get category-specific recommendations
  getCategoryRecommendations(category: string, limit = 6): Product[] {
    return products
      .filter((p) => p.category === category)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit)
  }
}

export const recommendationEngine = new AIRecommendationEngine()
