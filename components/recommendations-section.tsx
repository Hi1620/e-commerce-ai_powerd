"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "./product-card"
import { recommendationEngine } from "@/lib/recommendations"
import { useUser } from "@/lib/contexts/user-context"
import { useCart } from "@/lib/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/lib/data/products"

interface RecommendationsSectionProps {
  title?: string
  limit?: number
}

export function RecommendationsSection({ title = "Recommended for You", limit = 6 }: RecommendationsSectionProps) {
  const { user } = useUser()
  const { items, addToCart } = useCart()
  const { toast } = useToast()
  const [recommendations, setRecommendations] = useState<Product[]>([])

  useEffect(() => {
    const cartProductIds = items.map((item) => item.id)
    const orderProductIds = user?.orders.flatMap((order) => order.items.map((item) => item.productId)) || []

    const recs = recommendationEngine.getRecommendations(
      user?.id,
      user?.browsingHistory || [],
      cartProductIds,
      orderProductIds,
      limit,
    )

    setRecommendations(recs)
  }, [user, items, limit])

  const handleAddToCart = (product: Product) => {
    addToCart(product)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  if (recommendations.length === 0) return null

  return (
    <section className="py-8">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        {recommendations.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
        ))}
      </div>
    </section>
  )
}
