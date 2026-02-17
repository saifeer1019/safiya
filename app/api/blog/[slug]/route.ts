import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL || "")

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params

    const result = await sql(`SELECT * FROM blog_posts WHERE slug = $1`, [slug])

    if (result.length === 0) {
      return Response.json({ error: "Blog post not found" }, { status: 404 })
    }

    return Response.json(result[0])
  } catch (error) {
    console.error("[v0] Get blog post error:", error)
    return Response.json({ error: "Failed to fetch blog post" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params

    await sql(`DELETE FROM blog_posts WHERE slug = $1`, [slug])

    return Response.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete blog post error:", error)
    return Response.json({ error: "Failed to delete blog post" }, { status: 500 })
  }
}
