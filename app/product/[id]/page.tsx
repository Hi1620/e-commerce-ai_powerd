"use client"

import { use, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { products } from "@/lib/data/products"
import { useCart } from "@/lib/contexts/cart-context"
import { useUser } from "@/lib/contexts/user-context"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import Image from "next/image"
import Link from "next/link"
import { Star, ShoppingCart, Truck, ShieldCheck, ArrowLeft } from "lucide-react"
import { ProductCard } from "@/components/product-card"

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { addToCart } = useCart()
  const { addToBrowsingHistory } = useUser()
  const { toast } = useToast()

  const product = products.find((p) => p.id === id)

  useEffect(() => {
    if (product) {
      addToBrowsingHistory(product.id)
    }
  }, [product, addToBrowsingHistory])

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <Button asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    )
  }

  const handleAddToCart = () => {
    addToCart(product)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  // Get similar products from the same category
  const similarProducts = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)

  const deliveryDate = new Date()
  deliveryDate.setDate(deliveryDate.getDate() + product.deliveryDays)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href={`/category/${product.category}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to {product.category}
          </Link>
        </Button>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Product Image */}
          <div className="aspect-square relative bg-muted rounded-lg overflow-hidden">
            <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{product.brand}</p>
              <h1 className="text-3xl font-bold mb-4 text-balance">{product.name}</h1>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2 bg-primary text-primary-foreground px-3 py-1 rounded font-semibold">
                  {product.rating}
                  <Star className="h-4 w-4 fill-current" />
                </div>
                <span className="text-sm text-muted-foreground">(Based on customer reviews)</span>
              </div>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-4xl font-bold">₹{product.price.toLocaleString("en-IN")}</span>
                {product.stock > 0 ? (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    In Stock
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-destructive border-destructive">
                    Out of Stock
                  </Badge>
                )}
              </div>
            </div>

            <Separator />

            {/* Product Description */}
            <div>
              <h2 className="font-semibold text-lg mb-2">Product Details</h2>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            <Separator />

            {/* Delivery Info */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Truck className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Fast Delivery</p>
                  <p className="text-sm text-muted-foreground">
                    Get it by {deliveryDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} (
                    {product.deliveryDays} days)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Secure Transaction</p>
                  <p className="text-sm text-muted-foreground">Safe and secure payment processing</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button size="lg" className="w-full" onClick={handleAddToCart} disabled={product.stock === 0}>
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
              <Button size="lg" variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/cart">Go to Cart</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <section className="py-8">
            <h2 className="text-2xl font-bold mb-6">Similar Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {similarProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(p) => {
                    addToCart(p)
                    toast({
                      title: "Added to cart",
                      description: `${p.name} has been added to your cart.`,
                    })
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
