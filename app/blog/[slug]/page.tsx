"use client"

import { useParams } from "next/navigation"
import { Calendar, User, Clock, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Navigation from "@/components/navigation"

const blogPostsData: Record<string, any> = {
  "first-time-home-buyer-guide": {
    title: "First-Time Home Buyer Guide: Everything You Need to Know",
    author: "Sarah Mitchell",
    date: "March 15, 2025",
    category: "Guides",
    readTime: 8,
    image: "/first-time-home-buyers-guide.jpg",
    content: `
      <p>Navigating the home buying process can be overwhelming, especially if it's your first time. From understanding mortgage pre-approval to making an offer, there are many steps involved. This comprehensive guide will help you navigate each stage of the home buying journey with confidence.</p>

      <h2>Step 1: Get Pre-Approved for a Mortgage</h2>
      <p>Before you start house hunting, it's essential to get pre-approved for a mortgage. This process involves meeting with a lender who will review your financial situation, credit score, and employment history. Having a pre-approval letter shows sellers that you're a serious buyer and helps you determine your budget.</p>

      <h2>Step 2: Find a Real Estate Agent</h2>
      <p>A good real estate agent can make all the difference in your home buying experience. They'll help you navigate the market, identify properties that meet your needs, and negotiate on your behalf. Look for an agent with experience in your desired area and a track record of successful sales.</p>

      <h2>Step 3: Start Your Search</h2>
      <p>Once you're pre-approved and have an agent, it's time to start looking at properties. Make a list of must-haves versus nice-to-haves, and be realistic about your budget. Attend open houses and schedule private showings to get a feel for different properties and neighborhoods.</p>

      <h2>Step 4: Make an Offer</h2>
      <p>When you find the right property, your agent will help you prepare an offer. This includes determining the offer price, contingencies, and earnest money deposit. Be prepared for negotiations, as the seller may counter your offer.</p>

      <h2>Step 5: Home Inspection and Appraisal</h2>
      <p>After your offer is accepted, you'll typically have a period to get a home inspection. This is crucial as it can reveal any structural issues or needed repairs. Additionally, the lender will order an appraisal to ensure the property value supports the loan amount.</p>

      <h2>Step 6: Finalize Your Financing</h2>
      <p>Work with your lender to finalize your mortgage. You'll provide any additional documentation they need and lock in your interest rate. Review all loan terms carefully before proceeding to closing.</p>

      <h2>Step 7: Closing Day</h2>
      <p>At closing, you'll sign all final documents, receive the keys, and officially become a homeowner. Make sure to review all documents carefully and bring a valid ID. Your agent or attorney can help explain any documents you don't understand.</p>

      <h2>Important Tips for First-Time Buyers</h2>
      <ul>
        <li>Don't make large purchases or take on new debt before closing</li>
        <li>Keep your emergency fund intact for moving and unexpected home repairs</li>
        <li>Get homeowners insurance quotes before closing</li>
        <li>Plan for closing costs, typically 2-5% of the purchase price</li>
        <li>Don't skip the home inspection to save money</li>
      </ul>

      <p>Buying your first home is an exciting milestone. By following these steps and working with experienced professionals, you'll be well-prepared for the journey ahead.</p>
    `,
  },
  "real-estate-investment-trends-2025": {
    title: "Real Estate Investment Trends for 2025",
    author: "John Davis",
    date: "March 12, 2025",
    category: "Market Insights",
    readTime: 6,
    image: "/real-estate-investment-trends.jpg",
    content: `
      <p>The real estate investment landscape is constantly evolving. As we move through 2025, several key trends are shaping the market. Understanding these trends can help investors make informed decisions about where to deploy their capital.</p>

      <h2>1. Rise of Sustainable Properties</h2>
      <p>Investors are increasingly focusing on sustainable and energy-efficient properties. These homes command premium prices and attract a growing demographic of environmentally conscious buyers. Features like solar panels, smart home technology, and energy-efficient HVAC systems are becoming standard expectations.</p>

      <h2>2. Secondary Markets Gaining Traction</h2>
      <p>While primary markets remain strong, secondary cities are attracting significant investment. Lower acquisition costs, strong rental yields, and growing populations make these markets attractive for investment portfolios.</p>

      <h2>3. Remote Work Reshaping Preferences</h2>
      <p>The continued prevalence of remote work is changing property preferences. Properties with dedicated office spaces and outdoor amenities are in higher demand. This trend is supporting real estate values in previously overlooked areas.</p>

      <h2>4. Institutional Investors Entering Residential</h2>
      <p>Large institutional investors continue to enter the residential real estate market, particularly in multi-family properties. This institutional capital is driving price growth in strategic markets.</p>

      <p>Smart investors are looking at opportunities in emerging neighborhoods, multi-family properties, and adaptive reuse projects. Due diligence and local market analysis remain critical to successful investments.</p>
    `,
  },
  "home-staging-tips-sell-faster": {
    title: "Home Staging Tips to Sell Faster",
    author: "Emily Chen",
    date: "March 10, 2025",
    category: "Selling Tips",
    readTime: 5,
    image: "/home-staging-tips.png",
    content: `
      <p>Home staging is a powerful tool that can significantly impact how quickly your property sells and at what price. By strategically presenting your home, you can help buyers envision themselves living there.</p>

      <h2>Declutter and Depersonalize</h2>
      <p>Start by removing personal items, excess furniture, and clutter. Buyers want to imagine themselves in the space, not be distracted by family photos or unique personal décor.</p>

      <h2>Focus on Curb Appeal</h2>
      <p>The exterior of your home makes the first impression. Ensure landscaping is neat, paint the front door, add some potted plants, and make sure the entrance is clean and welcoming.</p>

      <h2>Highlight Key Features</h2>
      <p>Use lighting and furniture arrangement to draw attention to your home's best features. Highlight architectural details, views, and functional spaces.</p>

      <h2>Create Neutral Spaces</h2>
      <p>Paint walls in neutral colors and use neutral décor. This helps buyers envision their own style in the space.</p>

      <h2>Maximize Lighting</h2>
      <p>Good lighting makes spaces feel larger and more inviting. Open curtains, add lamps, and ensure all light bulbs are working.</p>

      <p>Professional staging can cost more but often results in faster sales and higher prices, making it a worthwhile investment.</p>
    `,
  },
  "interest-rates-home-affordability": {
    title: "The Impact of Interest Rates on Home Affordability",
    author: "Michael Rodriguez",
    date: "March 8, 2025",
    category: "Market Insights",
    readTime: 7,
    image: "/mortgage-interest-rates.png",
    content: `
      <p>Interest rates play a crucial role in home affordability. Even small changes in rates can significantly impact your monthly mortgage payment and overall purchasing power. Understanding this relationship is essential for prospective homebuyers.</p>

      <h2>How Interest Rates Affect Monthly Payments</h2>
      <p>On a $300,000 mortgage, a 1% change in interest rate can result in approximately $300 more or less per month. Over the life of a 30-year loan, this amounts to over $100,000 in additional payments.</p>

      <h2>Impact on Buying Power</h2>
      <p>When interest rates rise, your buying power decreases. With the same monthly budget, you can afford a less expensive home. Conversely, when rates fall, the same payment stretches further.</p>

      <h2>Long-Term vs. Short-Term Rates</h2>
      <p>Understand the difference between 15-year and 30-year mortgages. While 15-year mortgages typically have lower rates, monthly payments are higher. Choose based on your financial situation and goals.</p>

      <h2>Locking in Your Rate</h2>
      <p>When you find a favorable rate, you can typically lock it in for 30 to 60 days. This protects you from rate increases before closing.</p>

      <h2>Monitoring the Market</h2>
      <p>Keep an eye on Federal Reserve decisions and economic indicators that influence mortgage rates. This information can help you time your purchase strategically.</p>

      <p>While you can't control interest rates, understanding their impact helps you make informed decisions about when and how to buy.</p>
    `,
  },
  "best-neighborhoods-2025": {
    title: "Neighborhood Guide: The Best Up-and-Coming Areas",
    author: "Jessica Lee",
    date: "March 5, 2025",
    category: "Guides",
    readTime: 6,
    image: "/neighborhood-guide-real-estate.jpg",
    content: `
      <p>Finding the right neighborhood is just as important as finding the right home. Up-and-coming areas often offer great value and strong appreciation potential. Here are some factors to consider when evaluating neighborhoods.</p>

      <h2>Proximity to Amenities</h2>
      <p>Look for neighborhoods with good access to restaurants, shopping, entertainment, and cultural attractions. Also consider access to quality schools and healthcare facilities.</p>

      <h2>Transportation</h2>
      <p>Easy access to public transportation or proximity to major employment centers can significantly impact quality of life and property values.</p>

      <h2>Population Growth</h2>
      <p>Neighborhoods experiencing population growth typically see property appreciation. Research demographic trends and planned development in the area.</p>

      <h2>Safety and Community</h2>
      <p>Research crime statistics and community programs. A safe neighborhood with strong community engagement tends to maintain stable or appreciating values.</p>

      <h2>Development Plans</h2>
      <p>Check local government websites for planned infrastructure projects, commercial development, or transit expansions that could boost property values.</p>

      <p>Smart investors and homebuyers often identify neighborhoods on the verge of positive transformation for strong long-term returns.</p>
    `,
  },
  "home-improvements-maximum-roi": {
    title: "Top Home Improvement Projects for Maximum ROI",
    author: "David Thompson",
    date: "March 1, 2025",
    category: "Selling Tips",
    readTime: 9,
    image: "/home-improvement-roi.jpg",
    content: `
      <p>Not all home improvements offer the same return on investment. If you're planning to sell, focus on projects that appeal to the broadest range of buyers and offer strong ROI.</p>

      <h2>Kitchen Remodel</h2>
      <p>A minor kitchen remodel typically returns 60-70% of investment. Modern appliances, updated countertops, and fresh paint can dramatically transform this key selling feature.</p>

      <h2>Bathroom Upgrades</h2>
      <p>Even small bathroom updates can yield strong returns. Replacing fixtures, updating tile, and improving lighting are relatively affordable changes with significant impact.</p>

      <h2>Curb Appeal Improvements</h2>
      <p>Landscaping, new siding, and roof repairs offer some of the highest ROI. These projects significantly impact first impressions and property values.</p>

      <h2>Energy Efficiency</h2>
      <p>Installing ENERGY STAR windows, insulation, and efficient HVAC systems appeals to modern buyers and can return 50-80% of investment.</p>

      <h2>Flooring</h2>
      <p>Refinishing hardwood floors or installing quality new flooring can offer strong returns, especially when replacing worn carpet.</p>

      <h2>Projects to Avoid</h2>
      <p>Avoid overly personalized projects like unique paint colors, luxury upgrades beyond the neighborhood standard, or projects catering to niche interests. These rarely return full investment.</p>

      <p>Focus on universal improvements that appeal to most buyers and enhance your home's functionality and curb appeal.</p>
    `,
  },
}

export default function BlogPostPage() {
  const params = useParams()
  const slug = params?.slug as string
  const post = blogPostsData[slug]

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto py-16 px-4 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Post Not Found</h1>
          <Link href="/blog" className="text-primary hover:text-primary/80">
            ← Back to Blog
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Image */}
      <div className="relative h-96 bg-muted overflow-hidden">
        <img src={post.image || "/placeholder.svg"} alt={post.title} className="w-full h-full object-cover" />
      </div>

      {/* Article Content */}
      <article className="max-w-3xl mx-auto py-12 px-4">
        {/* Back Link */}
        <Link href="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>

        {/* Meta Information */}
        <div className="mb-8 pb-8 border-b border-muted">
          <div className="inline-block bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold mb-4">
            {post.category}
          </div>

          <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">{post.title}</h1>

          <div className="flex flex-wrap gap-6 text-muted-foreground text-sm">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              {post.author}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {post.date}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {post.readTime} min read
            </div>
          </div>
        </div>

        {/* Article Body */}
        <div className="prose prose-lg max-w-none text-foreground" dangerouslySetInnerHTML={{ __html: post.content }} />
      </article>

      {/* Related Articles CTA */}
      <section className="py-16 px-4 bg-muted/50 mt-12">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Looking for More Insights?</h2>
          <p className="text-muted-foreground mb-6">
            Check out our other articles for more real estate tips and market insights.
          </p>
          <Link
            href="/blog"
            className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold"
          >
            Read More Articles
          </Link>
        </div>
      </section>
    </div>
  )
}
