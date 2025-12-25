import { GoogleGenerativeAI } from "@google/generative-ai"
import { products } from "@/lib/data/products"

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null

export async function POST(request: Request) {
  try {
    const { query } = await request.json()

    if (!query || query.trim().length === 0) {
      return Response.json({ suggestions: [] })
    }

    // Get matching products
    const matchingProducts = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()),
    )

    // Use AI to generate smart refinement suggestions
    let aiSuggestions: string[] = []

    if (genAI && matchingProducts.length > 0) {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

        const prompt = `User searched for: "${query}"
        
We found ${matchingProducts.length} products. Here are some examples:
${matchingProducts
  .slice(0, 5)
  .map((p) => `- ${p.name} (${p.category})`)
  .join("\n")}

Based on this search, suggest 4-6 specific refinement options that would help the user narrow down their search. 
For example, if they search "bag", suggest: "trekking bag", "school bag", "laptop bag", "hand bag"
If they search "phone", suggest: "smartphone android", "smartphone iOS", "gaming phone", "budget phone"

Return ONLY a JSON array of strings, nothing else. Example format: ["option1", "option2", "option3"]`

        const result = await model.generateContent(prompt)
        const response = result.response
        const text = response.text().trim()

        // Try to parse JSON from the response
        const jsonMatch = text.match(/\[.*\]/s)
        if (jsonMatch) {
          aiSuggestions = JSON.parse(jsonMatch[0])
        }
      } catch (error) {
        console.error("[v0] AI suggestion error:", error)
        // Fall back to basic suggestions
      }
    }

    // Fallback: Generate basic suggestions from product names
    if (aiSuggestions.length === 0) {
      const uniqueTerms = new Set<string>()
      matchingProducts.slice(0, 10).forEach((p) => {
        const words = p.name.toLowerCase().split(" ")
        words.forEach((word) => {
          if (word.length > 3 && !query.toLowerCase().includes(word)) {
            uniqueTerms.add(word)
          }
        })
      })
      aiSuggestions = Array.from(uniqueTerms).slice(0, 6)
    }

    return Response.json({
      suggestions: aiSuggestions.slice(0, 6),
      resultCount: matchingProducts.length,
    })
  } catch (error) {
    console.error("[v0] Search suggestions error:", error)
    return Response.json({ suggestions: [], resultCount: 0 })
  }
}
