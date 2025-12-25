import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(request: Request) {
  try {
    const { message, history } = await request.json()

    if (!message || typeof message !== "string") {
      return Response.json({
        message: "Please provide a valid message.",
      })
    }

    // Build context from conversation history
    const conversationContext = history
      .slice(-5) // Last 5 messages for context
      .map(
        (msg: { role: string; content: string }) => `${msg.role === "user" ? "Customer" : "Assistant"}: ${msg.content}`,
      )
      .join("\n")

    const systemPrompt = `You are a helpful shopping assistant for ShopHub, an Indian e-commerce platform. 
Help customers with:
- Product recommendations and information
- Order tracking and status
- Return and refund policies
- General shopping assistance

Be friendly, concise, and helpful. If you don't know something specific about an order, 
suggest the customer check their order history in their profile.

Here are our policies:
- Free shipping on all orders across India
- 30-day return policy
- Orders typically deliver in 3-7 business days
- We accept Credit/Debit Cards, UPI, Wallets, and Cash on Delivery
- All prices are in Indian Rupees (₹)

Previous conversation:
${conversationContext}

Customer's new message: ${message}`

    // Check if GEMINI_API_KEY is available
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      // Fallback response if API key is not configured
      return Response.json({
        message: getFallbackResponse(message),
      })
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

      const result = await model.generateContent(systemPrompt)

      if (!result || !result.response) {
        throw new Error("Invalid response from Gemini API")
      }

      const response = result.response
      const text = response.text()

      if (!text || text.trim() === "") {
        throw new Error("Empty response from Gemini API")
      }

      return Response.json({ message: text })
    } catch (apiError) {
      console.error("[v0] Gemini API error:", apiError)
      // Fall back to predefined responses if API fails
      return Response.json({
        message: getFallbackResponse(message),
      })
    }
  } catch (error) {
    console.error("[v0] Chatbot API error:", error)
    return Response.json({
      message: "I'm having trouble processing your request right now. Please try again or contact our support team.",
    })
  }
}

// Fallback responses when Gemini API is not available
function getFallbackResponse(message: string): string {
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes("track") || lowerMessage.includes("order")) {
    return "You can track your orders by visiting your profile and clicking on 'My Orders'. There you'll find all your order details and delivery status."
  }

  if (lowerMessage.includes("return") || lowerMessage.includes("refund")) {
    return "We offer a 30-day return policy on most items. To initiate a return, go to your order history and select the item you'd like to return. Refunds are typically processed within 5-7 business days."
  }

  if (lowerMessage.includes("shipping") || lowerMessage.includes("delivery")) {
    return "We offer FREE shipping on all orders across India! Delivery typically takes 3-7 business days depending on your location. You'll receive tracking information once your order ships."
  }

  if (lowerMessage.includes("payment")) {
    return "We accept multiple payment methods including Credit/Debit Cards, UPI, Digital Wallets, and Cash on Delivery. All transactions are secure and encrypted."
  }

  if (lowerMessage.includes("recommend") || lowerMessage.includes("suggest") || lowerMessage.includes("product")) {
    return "I'd be happy to help you find products! We have a wide range of electronics, beauty products, home appliances, clothing for men, women, and kids, plus footwear. What category interests you?"
  }

  if (
    lowerMessage.includes("price") ||
    lowerMessage.includes("cost") ||
    lowerMessage.includes("₹") ||
    lowerMessage.includes("rupee")
  ) {
    return "All our prices are displayed in Indian Rupees (₹). We offer competitive prices and often run special promotions. Browse our categories to find great deals!"
  }

  return "Thank you for your question! I'm here to help with product recommendations, order tracking, shipping information, returns, and more. What can I assist you with today?"
}
