"use client"

import { Navbar } from "@/components/navbar"
import { ProductCard } from "@/components/product-card"
import { Chatbot } from "@/components/chatbot"
import { RecommendationsSection } from "@/components/recommendations-section"
import { products, categories } from "@/lib/data/products"
import { useCart } from "@/lib/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function HomePage() {
  const { addToCart } = useCart()
  const { toast } = useToast()

  const handleAddToCart = (product: (typeof products)[0]) => {
    addToCart(product)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <Navbar />

      <section className="bg-gradient-to-r from-primary/15 via-accent/20 to-primary/10 py-16 md:py-20 border-b">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-balance bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Welcome to ShopHub
            </h1>
            <p className="text-lg md:text-xl text-foreground/80 mb-8 text-pretty leading-relaxed">
              Discover amazing products across electronics, fashion, beauty, and home appliances. Shop with confidence
              and enjoy fast delivery across India.
            </p>
          </div>
          <div className="flex justify-end">
            <Button size="lg" className="shadow-lg hover:shadow-xl transition-all text-base px-8 py-6 bg-blue-600 hover:bg-blue-700 text-white" asChild>
              <Link href="#categories">
                Start Shopping <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="categories" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold mb-10 text-center md:text-left">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.id}`}
                className="flex flex-col items-center justify-center p-6 bg-card border-2 border-border rounded-xl hover:shadow-xl hover:border-primary/50 transition-all duration-300 group hover:-translate-y-1"
              >
                <span className="text-5xl mb-3 group-hover:scale-125 transition-transform duration-300">
                  {category.icon}
                </span>
                <span className="text-sm font-semibold text-center group-hover:text-primary transition-colors">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-b from-accent/10 to-muted/30">
        <div className="container mx-auto px-4">
          <RecommendationsSection title="Recommended for You" limit={6} />
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-4xl font-bold">Featured Products</h2>
            <Button
              variant="outline"
              className="hover:bg-primary hover:text-primary-foreground transition-colors bg-transparent"
              asChild
            >
              <Link href="/category/electronics">View All</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {products.slice(0, 10).map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Electronics Section */}
      <section className="py-16 bg-gradient-to-b from-muted/30 to-accent/10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-4xl font-bold">Electronics</h2>
            <Button
              variant="outline"
              className="hover:bg-primary hover:text-primary-foreground transition-colors bg-transparent"
              asChild
            >
              <Link href="/category/electronics">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products
              .filter((p) => p.category === "electronics")
              .slice(0, 4)
              .map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
          </div>
        </div>
      </section>

      {/* Fashion Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-4xl font-bold">Fashion & Clothing</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products
              .filter((p) => ["men", "women", "kids"].includes(p.category))
              .slice(0, 4)
              .map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
          </div>
        </div>
      </section>

      <footer className="bg-card border-t-2 py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div>
              <h3 className="font-bold text-xl mb-4 text-primary">About ShopHub</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your one-stop destination for quality products at great prices across India.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-4">Shop</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/category/electronics" className="hover:text-primary transition-colors">
                    Electronics
                  </Link>
                </li>
                <li>
                  <Link href="/category/beauty" className="hover:text-primary transition-colors">
                    Beauty
                  </Link>
                </li>
                <li>
                  <Link href="/category/men" className="hover:text-primary transition-colors">
                    Men's Fashion
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-4">Customer Service</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Returns & Refunds
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Shipping Info
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-4">Account</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/profile" className="hover:text-primary transition-colors">
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link href="/profile/orders" className="hover:text-primary transition-colors">
                    Order History
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-primary transition-colors">
                    Shopping Cart
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t-2 mt-10 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 ShopHub. All rights reserved. Made in India 🇮🇳</p>
          </div>
        </div>
      </footer>

      {/* AI Chatbot */}
      <Chatbot />
    </div>
  )
}
