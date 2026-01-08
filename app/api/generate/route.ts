import https from "https"
import { NextResponse } from "next/server"

type GenerateRequest = {
  prompt?: string
  image?: string
}

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

export async function POST(request: Request) {
  const { prompt, image }: GenerateRequest = await request.json()

  if (!prompt?.trim() || !image) {
    return NextResponse.json({ error: "Prompt and image are required." }, { status: 400 })
  }

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY." }, { status: 500 })
  }

  const referer = process.env.OPENROUTER_SITE_URL || "http://localhost:3000"
  const title = process.env.OPENROUTER_APP_NAME || "image-editor-clone"

  const payload = {
    model: "google/gemini-2.5-flash-image",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: prompt.trim() },
          { type: "image_url", image_url: { url: image } },
        ],
      },
    ],
  }

  const url = new URL(OPENROUTER_URL)
  const body = JSON.stringify(payload)
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": referer,
    "X-Title": title,
    "Content-Length": Buffer.byteLength(body).toString(),
  }

  let responseStatus = 502
  let responseText = ""

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      responseText = await new Promise<string>((resolve, reject) => {
        const req = https.request(
          {
            method: "POST",
            hostname: url.hostname,
            path: `${url.pathname}${url.search}`,
            headers,
            timeout: 60000,
          },
          (res) => {
            responseStatus = res.statusCode || 502
            let data = ""
            res.setEncoding("utf8")
            res.on("data", (chunk) => {
              data += chunk
            })
            res.on("end", () => resolve(data))
          }
        )
        req.on("timeout", () => req.destroy(new Error("OpenRouter request timed out.")))
        req.on("error", (err) => reject(err))
        req.write(body)
        req.end()
      })
      break
    } catch (err) {
      const message = err instanceof Error ? err.message : "OpenRouter request failed."
      if (attempt === 1) {
        return NextResponse.json({ error: message }, { status: 502 })
      }
    }
  }

  if (responseStatus < 200 || responseStatus >= 300) {
    return NextResponse.json(
      { error: responseText || "OpenRouter request failed." },
      { status: responseStatus }
    )
  }

  let data: any
  try {
    data = JSON.parse(responseText)
  } catch (err) {
    return NextResponse.json({ error: "Invalid JSON from OpenRouter." }, { status: 502 })
  }
  const message = data?.choices?.[0]?.message
  const messageImages = Array.isArray(message?.images) ? message.images : []
  const content = message?.content
  const contentImages = Array.isArray(content)
    ? content
        .filter((item: { type?: string }) => item?.type === "image_url")
        .map((item: { image_url?: { url?: string } }) => item?.image_url?.url)
        .filter(Boolean)
    : []
  const images = [...messageImages, ...contentImages]
    .map((item: any) => (typeof item === "string" ? item : item?.image_url?.url))
    .filter(Boolean)

  return NextResponse.json({ images })
}
