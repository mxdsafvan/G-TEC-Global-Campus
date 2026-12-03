import { useState } from 'react'

const FALLBACK_IMAGE = '/gtec-globe.gif'

export default function ImageWithFallback({ src, alt, className = '', ...props }) {
  const [failedSource, setFailedSource] = useState('')
  const hasFailed = failedSource === src && src !== FALLBACK_IMAGE
  const imageSrc = hasFailed ? FALLBACK_IMAGE : src
  const imageClassName = [className, hasFailed ? 'image-fallback' : ''].filter(Boolean).join(' ')

  return (
    <img
      {...props}
      src={imageSrc}
      alt={alt}
      className={imageClassName}
      onError={() => {
        if (!hasFailed) {
          console.warn('Image failed to load; showing local fallback:', src)
          setFailedSource(src)
        }
      }}
    />
  )
}
