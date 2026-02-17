"use client"

import { useState } from "react"
import { Search, Calendar, User, ArrowRight } from "lucide-react"
import Link from "next/link"
import Navigation from "@/components/navigation"

const blogPosts = [
  {
    id: 1,
    title: "First-Time Home Buyer Guide: Everything You Need to Know",
    excerpt:
      "Navigating the home buying process can be overwhelming. Here's a comprehensive guide to help first-time buyers make informed decisions.",
    category: "Guides",
    author: "Sarah Mitchell",
    date: "March 15, 2025",
    image: "/first-time-home-buyers-guide.jpg",
    slug: "first-time-home-buyer-guide",
    readTime: 8,
  },
  {
    id: 2,
    title: "Real Estate Investment Trends for 2025",
    excerpt: "Discover the top real estate investment opportunities and market trends shaping the industry this year.",
    category: "Market Insights",
    author: "John Davis",
    date: "March 12, 2025",
    image: "/real-estate-investment-trends.jpg",
    slug: "real-estate-investment-trends-2025",
    readTime: 6,
  },
  {
    id: 3,
    title: "Home Staging Tips to Sell Faster",
    excerpt: "Learn proven staging techniques that can help your property sell faster and at a better price.",
    category: "Selling Tips",
    author: "Emily Chen",
    date: "March 10, 2025",
    image: "/home-staging-tips.png",
    slug: "home-staging-tips-sell-faster",
    readTime: 5,
  },
  {
    id: 4,
    title: "The Impact of Interest Rates on Home Affordability",
    excerpt:
      "Understanding how rising and falling interest rates affect your monthly mortgage payments and buying power.",
    category: "Market Insights",
    author: "Michael Rodriguez",
    date: "March 8, 2025",
    image: "/mortgage-interest-rates.png",
    slug: "interest-rates-home-affordability",
    readTime: 7,
  },
  {
    id: 5,
    title: "Neighborhood Guide: The Best Up-and-Coming Areas",
    excerpt: "Explore emerging neighborhoods with high potential for appreciation and great lifestyle amenities.",
    category: "Guides",
    author: "Jessica Lee",
    date: "March 5, 2025",
    image: "/neighborhood-guide-real-estate.jpg",
    slug: "best-neighborhoods-2025",
    readTime: 6,
  },
  {
    id: 6,
    title: "Top Home Improvement Projects for Maximum ROI",
    excerpt: "Discover which renovations and improvements give you the best return on investment when selling.",
    category: "Selling Tips",
    author: "David Thompson",
    date: "March 1, 2025",
    image: "/home-improvement-roi.jpg",
    slug: "home-improvements-maximum-roi",
    readTime: 9,
  },
]

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const categories = ["Guides", "Market Insights", "Selling Tips"]

  const filteredPosts = blogPosts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || post.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="py-16 px-4 bg-primary">
        <div className="max-w-4xl mx-auto text-center text-primary-foreground">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Real Estate Insights & Tips</h1>
          <p className="text-lg opacity-90 text-balance">
            Expert advice and market insights to guide your real estate decisions
          </p>
        </div>
      </section>

      {/* Search & Filter Section */}
      <section className="py-8 px-4 border-b border-muted bg-card sticky top-20 z-40">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                selectedCategory === null
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {filteredPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <article className="bg-card border border-muted rounded-lg overflow-hidden hover:shadow-lg transition-all group h-full flex flex-col">
                    {/* Image */}
                    <div className="relative h-48 bg-muted overflow-hidden">
                      <img
                        src={post.image || "/placeholder.svg"}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
                        {post.category}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex flex-col flex-1">
                      <h2 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition line-clamp-2">
                        {post.title}
                      </h2>

                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{post.excerpt}</p>

                      {/* Meta Info */}
                      <div className="space-y-3 mt-auto pt-4 border-t border-muted">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {post.date}
                            </div>
                            <span>{post.readTime} min read</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <User className="w-4 h-4" />
                            {post.author}
                          </div>
                          <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">
                No articles found matching your search. Try different keywords or filters.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold text-foreground">Stay Updated</h2>
          <p className="text-muted-foreground">
            Subscribe to our newsletter for the latest real estate insights and market updates.
          </p>
          <form className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
