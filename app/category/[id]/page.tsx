"use client"

import { use } from "react"
import { Navbar } from "@/components/navbar"
import { ProductCard } from "@/components/product-card"
import { products } from "@/lib/data/products"
import { useCart } from "@/lib/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"

export default function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const categoryId = resolvedParams.id

  const { addToCart } = useCart()
  const { toast } = useToast()
  const [priceRange, setPriceRange] = useState([0, 150000])
  const [ratingFilter, setRatingFilter] = useState("all")
  const [sortBy, setSortBy] = useState("featured")

  const categoryProducts = products.filter((p) => p.category === categoryId)

  let filteredProducts = categoryProducts.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

  if (ratingFilter !== "all") {
    const minRating = Number.parseFloat(ratingFilter)
    filteredProducts = filteredProducts.filter((p) => p.rating >= minRating)
  }

  filteredProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price
      case "price-high":
        return b.price - a.price
      case "rating":
        return b.rating - a.rating
      default:
        return 0
    }
  })

  const handleAddToCart = (product: (typeof products)[0]) => {
    addToCart(product)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const categoryName = categoryId.charAt(0).toUpperCase() + categoryId.slice(1)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{categoryName}</h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 space-y-6">
            <div className="bg-card border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <SlidersHorizontal className="h-5 w-5" />
                <h2 className="font-semibold text-lg">Filters</h2>
              </div>

              {/* Price Range */}
              <div className="space-y-3 mb-6">
                <Label>Price Range</Label>
                <Slider
                  min={0}
                  max={150000}
                  step={1000}
                  value={priceRange}
                  onValueChange={setPriceRange}
                  className="mt-2"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>₹{priceRange[0].toLocaleString("en-IN")}</span>
                  <span>₹{priceRange[1].toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Rating Filter */}
              <div className="space-y-3 mb-6">
                <Label>Minimum Rating</Label>
                <RadioGroup value={ratingFilter} onValueChange={setRatingFilter}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="all" />
                    <Label htmlFor="all" className="font-normal">
                      All Ratings
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="4" id="4star" />
                    <Label htmlFor="4star" className="font-normal">
                      4★ & above
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="4.5" id="4.5star" />
                    <Label htmlFor="4.5star" className="font-normal">
                      4.5★ & above
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Sort By */}
              <div className="space-y-3">
                <Label>Sort By</Label>
                <RadioGroup value={sortBy} onValueChange={setSortBy}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="featured" id="featured" />
                    <Label htmlFor="featured" className="font-normal">
                      Featured
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="price-low" id="price-low" />
                    <Label htmlFor="price-low" className="font-normal">
                      Price: Low to High
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="price-high" id="price-high" />
                    <Label htmlFor="price-high" className="font-normal">
                      Price: High to Low
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="rating" id="rating" />
                    <Label htmlFor="rating" className="font-normal">
                      Highest Rated
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button
                variant="outline"
                className="w-full mt-4 bg-transparent"
                onClick={() => {
                  setPriceRange([0, 150000])
                  setRatingFilter("all")
                  setSortBy("featured")
                }}
              >
                Clear Filters
              </Button>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-4 text-sm text-muted-foreground">Showing {filteredProducts.length} products</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No products found matching your filters.</p>
                <Button
                  variant="outline"
                  className="mt-4 bg-transparent"
                  onClick={() => {
                    setPriceRange([0, 150000])
                    setRatingFilter("all")
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
