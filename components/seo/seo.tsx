"use client"

import { useEffect } from "react"

interface SEOProps {
  title?: string
  description?: string
  url?: string
  image?: string
}

export function SEO({ title, description, url, image }: SEOProps) {
  useEffect(() => {
    const defaultTitle = "PhotoStream"
    const defaultDescription = "A modern way to share and discover photos from creators."
    const fullTitle = title ? `${title} | ${defaultTitle}` : defaultTitle

    document.title = fullTitle

    const setMeta = (key: string, content: string | undefined, property = false) => {
      if (!content) return
      const selector = property ? `meta[property=\"${key}\"]` : `meta[name=\"${key}\"]`
      let tag = document.head.querySelector(selector) as HTMLMetaElement | null
      if (!tag) {
        tag = document.createElement("meta")
        tag.setAttribute(property ? "property" : "name", key)
        document.head.appendChild(tag)
      }
      tag.setAttribute("content", content)
    }

    const effectiveUrl = url || (typeof window !== "undefined" ? window.location.href : "")
    const effectiveImage = image || "/photostream-icon.svg"
    const effectiveDescription = description || defaultDescription

    setMeta("description", effectiveDescription)
    setMeta("og:title", fullTitle, true)
    setMeta("og:description", effectiveDescription, true)
    setMeta("og:url", effectiveUrl, true)
    setMeta("og:image", effectiveImage, true)
    setMeta("twitter:card", "summary_large_image")
    setMeta("twitter:title", fullTitle)
    setMeta("twitter:description", effectiveDescription)
    setMeta("twitter:image", effectiveImage)

    if (effectiveUrl) {
      let linkTag = document.head.querySelector("link[rel=\"canonical\"]") as HTMLLinkElement | null
      if (!linkTag) {
        linkTag = document.createElement("link")
        linkTag.rel = "canonical"
        document.head.appendChild(linkTag)
      }
      linkTag.href = effectiveUrl
    }
  }, [title, description, url, image])

  return null
}
