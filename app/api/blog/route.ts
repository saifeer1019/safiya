import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const limit = searchParams.get("limit") || "10"
    const offset = searchParams.get("offset") || "0"

    let query = `SELECT * FROM blog_posts`
    const params: any[] = []

    if (category) {
      query += ` WHERE category = $1`
      params.push(category)
      query += ` ORDER BY date DESC LIMIT $2 OFFSET $3`
      params.push(limit, offset)
    } else {
      query += ` ORDER BY date DESC LIMIT $1 OFFSET $2`
      params.push(limit, offset)
    }

    const posts = await sql(query, params)

    return Response.json({ posts, count: posts.length })
  } catch (error) {
    console.error("[v0] Blog API error:", error)
    return Response.json({ error: "Failed to fetch blog posts" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, slug, excerpt, content, category, author, read_time, image_url } = body

    const result = await sql(
      `INSERT INTO blog_posts (title, slug, excerpt, content, category, author, read_time, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, slug, excerpt, content, category, author, read_time, image_url],
    )

    return Response.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Add blog post error:", error)
    return Response.json({ error: "Failed to add blog post" }, { status: 500 })
  }
}
