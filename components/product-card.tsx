"use client"

import Link from "next/link"
import Image from "next/image"
import { Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Product } from "@/lib/data/products"

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Card className="group overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 duration-300">
      <Link href={`/product/${product.id}`}>
        <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-muted to-accent/20">
          <Image
            src={product.image || "/placeholder.svg"}
            alt={product.name}
            fill
            className="object-cover transition-transform group-hover:scale-110 duration-500"
          />
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-muted-foreground mb-2">{product.brand}</p>
        </Link>
        <div className="flex items-center gap-1 mb-2">
          <div className="flex items-center gap-1 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm">
            {product.rating}
            <Star className="h-3 w-3 fill-current" />
          </div>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div>
            <p className="text-xl font-bold text-foreground">₹{product.price.toLocaleString("en-IN")}</p>
            <p className="text-xs text-green-600 font-medium">Free Delivery in {product.deliveryDays} days</p>
          </div>
          {onAddToCart && (
            <Button
              size="sm"
              className="shadow-md hover:shadow-lg transition-shadow"
              onClick={(e) => {
                e.preventDefault()
                onAddToCart(product)
              }}
            >
              Add
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
