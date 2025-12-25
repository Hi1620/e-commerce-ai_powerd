"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { useCart } from "@/lib/contexts/cart-context"
import { useUser } from "@/lib/contexts/user-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { CreditCard, Wallet, Banknote, Lock } from "lucide-react"
import Link from "next/link"

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const { user, isLoggedIn, addAddress, addOrder } = useUser()
  const router = useRouter()
  const { toast } = useToast()

  const [paymentMethod, setPaymentMethod] = useState("card")
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    zipCode: "",
  })
  const [selectedAddressId, setSelectedAddressId] = useState<string>("")

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-md mx-auto text-center">
            <CardContent className="pt-12 pb-12">
              <Lock className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">Login Required</h2>
              <p className="text-muted-foreground mb-6">Please login to continue with checkout</p>
              <Button asChild>
                <Link href="/auth/login">Login</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    router.push("/cart")
    return null
  }

  const handlePlaceOrder = () => {
    // Validate address
    if (!selectedAddressId) {
      if (
        !address.fullName ||
        !address.phone ||
        !address.addressLine1 ||
        !address.city ||
        !address.state ||
        !address.zipCode
      ) {
        toast({
          title: "Incomplete Address",
          description: "Please fill in all required address fields",
          variant: "destructive",
        })
        return
      }
    }

    // Calculate delivery date (3-7 days)
    const deliveryDate = new Date()
    const randomDays = Math.floor(Math.random() * 5) + 3 // 3 to 7 days
    deliveryDate.setDate(deliveryDate.getDate() + randomDays)

    // Get shipping address
    let shippingAddress
    if (selectedAddressId) {
      shippingAddress = user?.addresses.find((a) => a.id === selectedAddressId)!
    } else {
      // Save new address
      const newAddress = {
        ...address,
        isDefault: user?.addresses.length === 0,
      }
      addAddress(newAddress)
      shippingAddress = { ...newAddress, id: `addr-${Date.now()}` }
    }

    // Create order
    const order = {
      items: items.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      totalAmount: totalPrice * 1.1, // Including tax
      status: "confirmed" as const,
      paymentMethod:
        paymentMethod === "card"
          ? "Credit Card"
          : paymentMethod === "upi"
            ? "UPI"
            : paymentMethod === "wallet"
              ? "Wallet"
              : "Cash on Delivery",
      paymentStatus: paymentMethod === "cod" ? ("PENDING" as const) : ("SUCCESS" as const),
      shippingAddress,
      deliveryDate: deliveryDate.toISOString(),
    }

    addOrder(order)
    clearCart()

    // Redirect to confirmation page
    router.push(`/order-confirmation?orderId=order-${Date.now()}&deliveryDate=${deliveryDate.toISOString()}`)
  }

  const subtotal = totalPrice
  const tax = totalPrice * 0.1
  const total = totalPrice * 1.1

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle>1. Delivery Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {user?.addresses && user.addresses.length > 0 && (
                  <div className="space-y-3">
                    <Label>Select Saved Address</Label>
                    <RadioGroup value={selectedAddressId} onValueChange={setSelectedAddressId}>
                      {user.addresses.map((addr) => (
                        <div key={addr.id} className="flex items-start space-x-2 p-3 border rounded-lg">
                          <RadioGroupItem value={addr.id} id={addr.id} className="mt-1" />
                          <Label htmlFor={addr.id} className="flex-1 font-normal cursor-pointer">
                            <p className="font-semibold">{addr.fullName}</p>
                            <p className="text-sm text-muted-foreground">
                              {addr.addressLine1}, {addr.addressLine2 && `${addr.addressLine2}, `}
                              {addr.city}, {addr.state} {addr.zipCode}
                            </p>
                            <p className="text-sm text-muted-foreground">{addr.phone}</p>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                    <div className="relative">
                      <Separator />
                      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-sm text-muted-foreground">
                        OR
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <h3 className="font-semibold">Add New Address</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        disabled={!!selectedAddressId}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        disabled={!!selectedAddressId}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="addressLine1">Address Line 1 *</Label>
                    <Input
                      id="addressLine1"
                      value={address.addressLine1}
                      onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
                      disabled={!!selectedAddressId}
                    />
                  </div>
                  <div>
                    <Label htmlFor="addressLine2">Address Line 2</Label>
                    <Input
                      id="addressLine2"
                      value={address.addressLine2}
                      onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
                      disabled={!!selectedAddressId}
                    />
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        disabled={!!selectedAddressId}
                      />
                    </div>
                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        value={address.state}
                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                        disabled={!!selectedAddressId}
                      />
                    </div>
                    <div>
                      <Label htmlFor="zipCode">ZIP Code *</Label>
                      <Input
                        id="zipCode"
                        value={address.zipCode}
                        onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
                        disabled={!!selectedAddressId}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle>2. Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-accent">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center gap-3 flex-1 cursor-pointer">
                      <CreditCard className="h-5 w-5" />
                      <div>
                        <p className="font-medium">Credit / Debit Card</p>
                        <p className="text-sm text-muted-foreground">Pay securely with your card</p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-accent">
                    <RadioGroupItem value="upi" id="upi" />
                    <Label htmlFor="upi" className="flex items-center gap-3 flex-1 cursor-pointer">
                      <Wallet className="h-5 w-5" />
                      <div>
                        <p className="font-medium">UPI</p>
                        <p className="text-sm text-muted-foreground">Pay using UPI apps</p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-accent">
                    <RadioGroupItem value="wallet" id="wallet" />
                    <Label htmlFor="wallet" className="flex items-center gap-3 flex-1 cursor-pointer">
                      <Wallet className="h-5 w-5" />
                      <div>
                        <p className="font-medium">Wallet</p>
                        <p className="text-sm text-muted-foreground">Pay using digital wallet</p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-accent">
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod" className="flex items-center gap-3 flex-1 cursor-pointer">
                      <Banknote className="h-5 w-5" />
                      <div>
                        <p className="font-medium">Cash on Delivery</p>
                        <p className="text-sm text-muted-foreground">Pay when you receive</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.name} x{item.quantity}
                      </span>
                      <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium text-green-600">FREE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (10%)</span>
                    <span className="font-medium">${tax.toFixed(2)}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-lg">
                  <span className="font-bold">Total</span>
                  <span className="font-bold">${total.toFixed(2)}</span>
                </div>

                <Button size="lg" className="w-full" onClick={handlePlaceOrder}>
                  Place Order
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  By placing this order, you agree to our terms and conditions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
