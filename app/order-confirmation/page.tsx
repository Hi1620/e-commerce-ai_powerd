"use client"

import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, Package, Truck } from "lucide-react"
import Link from "next/link"

export default function OrderConfirmationPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const deliveryDateStr = searchParams.get("deliveryDate")

  const deliveryDate = deliveryDateStr ? new Date(deliveryDateStr) : new Date()

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>

            <h1 className="text-3xl font-bold mb-3">Order Placed Successfully!</h1>
            <p className="text-muted-foreground mb-8">Thank you for your purchase. Your order has been confirmed.</p>

            <div className="bg-muted rounded-lg p-6 mb-8 text-left">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Order ID</p>
                  <p className="font-semibold">{orderId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Expected Delivery</p>
                  <p className="font-semibold">
                    {deliveryDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="flex flex-col items-center p-4 bg-accent rounded-lg">
                <Package className="h-8 w-8 text-primary mb-2" />
                <p className="text-sm font-medium">Order Confirmed</p>
                <p className="text-xs text-muted-foreground">We've received your order</p>
              </div>
              <div className="flex flex-col items-center p-4 bg-accent rounded-lg">
                <Package className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium">Processing</p>
                <p className="text-xs text-muted-foreground">Your order is being prepared</p>
              </div>
              <div className="flex flex-col items-center p-4 bg-accent rounded-lg">
                <Truck className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium">On the Way</p>
                <p className="text-xs text-muted-foreground">Arriving soon</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg">
                <Link href="/profile/orders">View Order Details</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-transparent">
                <Link href="/">Continue Shopping</Link>
              </Button>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">Order confirmation has been sent to your email address</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
