import { Upload } from 'lucide-react'
import { useCallback, useState } from 'react'

interface AttachmentDropzoneProps {
  onFiles: (files: File[]) => void
}

export default function AttachmentDropzone({ onFiles }: AttachmentDropzoneProps) {
  const [active, setActive] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setActive(false)
      onFiles(Array.from(e.dataTransfer.files))
    },
    [onFiles]
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) onFiles(Array.from(e.target.files))
  }

  return (
    <div
      className={`dropzone ${active ? 'active' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setActive(true)
      }}
      onDragLeave={() => setActive(false)}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <Upload size={32} color="rgba(255,255,255,0.3)" />
      <p style={{ color: '#c4cad4', fontSize: 14, marginTop: 8 }}>
        拖拽文件到此处，或点击上传
      </p>
      <p style={{ color: '#8b93a5', fontSize: 12, marginTop: 4 }}>
        支持 jpg / png / pdf / docx / xlsx，单个文件不超过 20MB
      </p>
      <input id="fileInput" type="file" multiple hidden onChange={handleChange} />
    </div>
  )
}
