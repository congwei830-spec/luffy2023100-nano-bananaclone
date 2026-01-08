"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Upload, ImageIcon } from "lucide-react"

export function ImageEditor() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [prompt, setPrompt] = useState("")
  const [outputImages, setOutputImages] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Image must be 10MB or smaller.")
        return
      }
      setError(null)
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleGenerate = async () => {
    if (!selectedImage || !prompt.trim()) return
    setIsGenerating(true)
    setError(null)
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, image: selectedImage }),
      })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}
      if (!res.ok) {
        throw new Error(data?.error || "Generation failed. Please try again.")
      }
      setOutputImages(Array.isArray(data?.images) ? data.images : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section id="generator" className="py-16 md:py-24 bg-muted/30">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Get Started</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Try The AI Editor - Experience the power of nano-banana's natural language image editing
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-6">Prompt Engine</h3>
            <p className="text-sm text-muted-foreground mb-6">Transform your image with AI-powered editing</p>

            <div className="space-y-6">
              <div>
                <Label htmlFor="image-upload" className="text-base mb-3 block">
                  Reference Image
                </Label>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center gap-3">
                    {selectedImage ? (
                      <img src={selectedImage || "/placeholder.svg"} alt="Uploaded" className="max-h-40 rounded-lg" />
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Add Image</p>
                          <p className="text-sm text-muted-foreground">Max 10MB</p>
                        </div>
                      </>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <Label htmlFor="prompt" className="text-base mb-3 block">
                  Main Prompt
                </Label>
                <Textarea
                  id="prompt"
                  placeholder="Describe how you want to transform the image..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-32 resize-none"
                />
              </div>

              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={!selectedImage || !prompt.trim() || isGenerating}
                onClick={handleGenerate}
              >
                {isGenerating ? "Generating..." : "Generate Now"}
              </Button>

              {error ? <p className="text-sm text-destructive">{error}</p> : null}
            </div>
          </Card>

          <Card className="p-6 flex flex-col bg-muted/50">
            <h3 className="text-xl font-semibold mb-2">Output Gallery</h3>
            {isGenerating ? (
              <p className="text-sm text-muted-foreground">Generating your image...</p>
            ) : outputImages.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {outputImages.map((src, index) => (
                  <div key={`${src}-${index}`} className="rounded-lg overflow-hidden border border-border bg-background">
                    <img src={src} alt={`Generated ${index + 1}`} className="w-full h-auto" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 text-center">
                <ImageIcon className="w-20 h-20 text-muted-foreground/50 mb-4" />
                <p className="text-sm text-muted-foreground">
                  Your ultra-fast AI creations appear here instantly
                </p>
                <p className="text-xs text-muted-foreground mt-4 max-w-xs">
                  Ready for instant generation. Enter your prompt and unleash the power.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </section>
  )
}
