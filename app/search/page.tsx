"use client"

import { Navbar } from "@/components/navbar"
import { ProductCard } from "@/components/product-card"
import { products } from "@/lib/data/products"
import { useCart } from "@/lib/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"
import { useSearchParams } from "next/navigation"
import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sparkles, Filter, X } from "lucide-react"

export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get("q") || ""
  const { addToCart } = useCart()
  const { toast } = useToast()

  const [aiSuggestions, setAiSuggestions] = useState<string[]>([])
  const [selectedRefinement, setSelectedRefinement] = useState<string>("")
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 150000])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [minRating, setMinRating] = useState<number>(0)
  const [sortBy, setSortBy] = useState<string>("relevance")
  const [showFilters, setShowFilters] = useState(true)

  // Fetch AI suggestions
  useEffect(() => {
    if (query) {
      fetch("/api/search-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      })
        .then((res) => res.json())
        .then((data) => {
          setAiSuggestions(data.suggestions || [])
        })
        .catch((error) => {
          console.error("[v0] Failed to fetch suggestions:", error)
        })
    }
  }, [query])

  const handleAddToCart = (product: (typeof products)[0]) => {
    addToCart(product)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  // Filter and search products
  const filteredProducts = useMemo(() => {
    const searchQuery = selectedRefinement || query
    let results = products.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )

    // Apply filters
    if (selectedCategory !== "all") {
      results = results.filter((p) => p.category === selectedCategory)
    }

    results = results.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

    results = results.filter((p) => p.rating >= minRating)

    // Apply sorting
    if (sortBy === "price-low") {
      results.sort((a, b) => a.price - b.price)
    } else if (sortBy === "price-high") {
      results.sort((a, b) => b.price - a.price)
    } else if (sortBy === "rating") {
      results.sort((a, b) => b.rating - a.rating)
    }

    return results
  }, [query, selectedRefinement, selectedCategory, priceRange, minRating, sortBy])

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Search Results for "{selectedRefinement || query}"</h1>
          <p className="text-muted-foreground">
            Found {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* AI Suggestions */}
        {aiSuggestions.length > 0 && (
          <Card className="p-4 mb-6 bg-gradient-to-r from-primary/5 to-accent/10 border-2">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold mb-3 text-sm">AI-Powered Suggestions: Refine your search</p>
                <div className="flex flex-wrap gap-2">
                  {aiSuggestions.map((suggestion, index) => (
                    <Button
                      key={index}
                      variant={selectedRefinement === suggestion ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        if (selectedRefinement === suggestion) {
                          setSelectedRefinement("")
                        } else {
                          setSelectedRefinement(suggestion)
                        }
                      }}
                      className="text-sm hover:scale-105 transition-transform"
                    >
                      {suggestion}
                    </Button>
                  ))}
                  {selectedRefinement && (
                    <Button variant="ghost" size="sm" onClick={() => setSelectedRefinement("")} className="text-sm">
                      <X className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        )}

        <div className="flex gap-6">
          {/* Filter Sidebar */}
          <aside
            className={`${
              showFilters ? "w-64 opacity-100" : "w-0 opacity-0"
            } transition-all duration-300 overflow-hidden flex-shrink-0`}
          >
            <Card className="p-6 sticky top-20">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                </h2>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-sm">Category</h3>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="electronics">Electronics</SelectItem>
                    <SelectItem value="beauty">Beauty</SelectItem>
                    <SelectItem value="home">Home Appliances</SelectItem>
                    <SelectItem value="men">Men</SelectItem>
                    <SelectItem value="women">Women</SelectItem>
                    <SelectItem value="kids">Kids</SelectItem>
                    <SelectItem value="shoes">Shoes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-sm">Price Range</h3>
                <div className="px-2">
                  <Slider
                    min={0}
                    max={150000}
                    step={1000}
                    value={priceRange}
                    onValueChange={(value) => setPriceRange(value as [number, number])}
                    className="mb-3"
                  />
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>₹{priceRange[0].toLocaleString("en-IN")}</span>
                    <span>₹{priceRange[1].toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Rating Filter */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-sm">Minimum Rating</h3>
                <Select value={minRating.toString()} onValueChange={(v) => setMinRating(Number(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Any Rating</SelectItem>
                    <SelectItem value="3">3★ & above</SelectItem>
                    <SelectItem value="4">4★ & above</SelectItem>
                    <SelectItem value="4.5">4.5★ & above</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Clear Filters */}
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => {
                  setPriceRange([0, 150000])
                  setSelectedCategory("all")
                  setMinRating(0)
                  setSelectedRefinement("")
                }}
              >
                Clear All Filters
              </Button>
            </Card>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Sort and Toggle Filters */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="md:hidden">
                <Filter className="h-4 w-4 mr-2" />
                {showFilters ? "Hide" : "Show"} Filters
              </Button>

              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance">Relevance</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Rating</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filters Display */}
            {(selectedCategory !== "all" || minRating > 0 || selectedRefinement) && (
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {selectedCategory !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedCategory}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => setSelectedCategory("all")}
                    />
                  </Badge>
                )}
                {minRating > 0 && (
                  <Badge variant="secondary" className="gap-1">
                    {minRating}★ & above
                    <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => setMinRating(0)} />
                  </Badge>
                )}
                {selectedRefinement && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedRefinement}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => setSelectedRefinement("")}
                    />
                  </Badge>
                )}
              </div>
            )}

            {/* Products */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-xl font-semibold mb-2">No products found</p>
                <p className="text-muted-foreground mb-6">Try adjusting your filters or search query</p>
                <Button
                  onClick={() => {
                    setPriceRange([0, 150000])
                    setSelectedCategory("all")
                    setMinRating(0)
                    setSelectedRefinement("")
                  }}
                >
                  Clear All Filters
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
