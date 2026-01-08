import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const showcaseItems = [
  {
    image: "/majestic-mountain-landscape-at-sunset-with-dramati.jpg",
    title: "Ultra-Fast Mountain Generation",
    subtitle: "Created in 0.8 seconds with Nano Banana's optimized neural engine",
  },
  {
    image: "/lush-garden-with-vibrant-flowers-and-butterflies.jpg",
    title: "Instant Garden Creation",
    subtitle: "Complex scene rendered in milliseconds using Nano Banana technology",
  },
  {
    image: "/tropical-beach-with-crystal-clear-turquoise-water-.jpg",
    title: "Real-time Beach Synthesis",
    subtitle: "Nano Banana delivers photorealistic results at lightning speed",
  },
  {
    image: "/stunning-aurora-borealis-dancing-over-snowy-landsc.jpg",
    title: "Rapid Aurora Generation",
    subtitle: "Advanced effects processed instantly with Nano Banana AI",
  },
]

export function Showcase() {
  return (
    <section id="showcase" className="py-16 md:py-24 bg-muted/30">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Showcase</h2>
          <p className="text-lg text-muted-foreground">
            Lightning-Fast AI Creations - See what Nano Banana generates in milliseconds
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {showcaseItems.map((item, index) => (
            <div key={index} className="group relative overflow-hidden rounded-lg">
              <img
                src={item.image || "/placeholder.svg"}
                alt={item.title}
                className="w-full h-[300px] md:h-[400px] object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-6">
                <Badge
                  variant="secondary"
                  className="w-fit mb-3 bg-primary/20 text-primary-foreground border-primary/30"
                >
                  Nano Banana Speed
                </Badge>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-white/90">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-lg mb-6">Experience the power of Nano Banana yourself</p>
          <Button size="lg" variant="outline" asChild>
            <Link href="#generator">Try Nano Banana Generator</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
