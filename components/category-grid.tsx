import { Home, Building2, Wifi, Leaf } from "lucide-react"
import Link from "next/link"

const categories = [
  {
    id: 1,
    title: "Houses",
    description: "Single-family homes and estates",
    icon: Home,
    count: "2,450",
  },
  {
    id: 2,
    title: "Apartments",
    description: "Urban condos and apartments",
    icon: Building2,
    count: "3,120",
  },
  {
    id: 3,
    title: "Luxury",
    description: "Premium and high-end properties",
    icon: Wifi,
    count: "890",
  },
  {
    id: 4,
    title: "Land",
    description: "Vacant land and acres",
    icon: Leaf,
    count: "456",
  },
]

export default function CategoryGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {categories.map((category) => {
        const Icon = category.icon
        return (
          <Link
            key={category.id}
            href="/listings"
            className="bg-card border border-muted p-6 rounded-lg hover:shadow-md hover:border-primary transition-all group cursor-pointer"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition">
                <Icon className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground">{category.title}</h3>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </div>
              <p className="text-2xl font-bold text-primary">{category.count}</p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
