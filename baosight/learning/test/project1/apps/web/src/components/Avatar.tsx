interface AvatarProps {
  name?: string | null
  src?: string | null
  size?: number
}

export default function Avatar({ name, src, size = 32 }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={name || ''}
        className="avatar"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {name?.charAt(0).toUpperCase() || '?'}
    </div>
  )
}
