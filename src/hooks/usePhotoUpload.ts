import { useState, useRef, useCallback } from 'react'
import { toast } from 'sonner'

interface UsePhotoUploadOptions {
  maxSizeMB?: number
  onUpload?: (dataUrl: string) => void
}

/**
 * Reusable hook for single-photo upload via FileReader.
 * Returns inputRef, photo state, trigger function, and handler.
 */
export function usePhotoUpload({ maxSizeMB = 2, onUpload }: UsePhotoUploadOptions = {}) {
  const [photo, setPhoto] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const openFilePicker = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        toast.error('Arquivo não é uma imagem válida')
        return
      }

      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`Imagem deve ter no máximo ${maxSizeMB}MB`)
        return
      }

      const reader = new FileReader()
      reader.onload = (ev) => {
        const result = ev.target?.result as string
        setPhoto(result)
        onUpload?.(result)
      }
      reader.readAsDataURL(file)
    },
    [maxSizeMB, onUpload]
  )

  const resetPhoto = useCallback(() => setPhoto(''), [])

  return {
    photo,
    setPhoto,
    inputRef,
    openFilePicker,
    handleFileChange,
    resetPhoto,
  }
}
