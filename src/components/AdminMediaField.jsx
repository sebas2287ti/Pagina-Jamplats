import { useState, useRef } from 'react'

function AdminMediaField({
  label,
  value,
  onChange,
  accept = 'image/png,image/jpeg,image/webp',
  isVideo = false,
  csrfToken,
  mediaLibrary = [],
  onMediaUploaded,
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [galleryOpen, setGalleryOpen] = useState(false)
  const fileRef = useRef(null)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)

    try {
      const dataBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(new Error('No se pudo leer el archivo.'))
        reader.readAsDataURL(file)
      })

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Error al subir archivo.')
      } else {
        onChange(data.url)
        if (onMediaUploaded) onMediaUploaded()
      }
    } catch {
      setError('No se pudo subir el archivo al servidor.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const filteredLibrary = mediaLibrary.filter((item) =>
    isVideo ? item.tipo === 'video' : item.tipo === 'imagen'
  )

  return (
    <div className="space-y-2">
      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="w-24 h-16 rounded-xl overflow-hidden border-2 border-[#4ea505]/30 bg-[#1c7605]/5 flex-shrink-0 flex items-center justify-center">
          {value ? (
            isVideo ? (
              <video
                src={value}
                className="w-full h-full object-cover"
                muted
                playsInline
              />
            ) : (
              <img
                src={value}
                alt={label}
                className="w-full h-full object-cover"
              />
            )
          ) : (
            <span className="text-[10px] font-bold text-[#4ea505]">Sin media</span>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={isVideo ? '/uploads/video.mp4 o URL https://...' : '/media/imagen.jpg'}
            className="w-full px-3.5 py-2 rounded-xl border border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs font-medium text-[#1c7605]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-1.5 rounded-full bg-[#1c7605] hover:bg-[#4ea505] disabled:opacity-60 text-white text-[11px] font-extrabold transition-colors cursor-pointer"
            >
              {uploading
                ? 'Subiendo...'
                : isVideo
                  ? '↑ Subir Video (MP4/WebM)'
                  : '↑ Subir Imagen'}
            </button>

            {filteredLibrary.length > 0 && (
              <button
                type="button"
                onClick={() => setGalleryOpen((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-full bg-[#85d208]/25 hover:bg-[#85d208]/45 text-[#1c7605] text-[11px] font-extrabold transition-colors cursor-pointer"
              >
                {galleryOpen ? 'Cerrar galería' : 'Elegir de galería'}
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p className="text-xs font-bold text-red-600">{error}</p>
      )}

      {galleryOpen && filteredLibrary.length > 0 && (
        <div className="p-3 rounded-2xl bg-[#85d208]/10 border border-[#4ea505]/30 grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-52 overflow-y-auto">
          {filteredLibrary.map((m) => (
            <button
              key={m.url}
              type="button"
              onClick={() => {
                onChange(m.url)
                setGalleryOpen(false)
              }}
              className={`group relative rounded-xl overflow-hidden border-2 h-16 cursor-pointer ${
                value === m.url
                  ? 'border-[#1c7605] ring-2 ring-[#85d208]'
                  : 'border-transparent hover:border-[#4ea505]'
              }`}
              title={m.nombre}
            >
              {m.tipo === 'video' ? (
                <div className="w-full h-full bg-[#1c7605] text-white text-[10px] font-bold flex items-center justify-center p-1 text-center">
                  🎬 {m.nombre}
                </div>
              ) : (
                <img
                  src={m.url}
                  alt={m.nombre}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminMediaField
