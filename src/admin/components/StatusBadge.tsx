interface StatusBadgeProps {
  published: boolean
}

function StatusBadge({ published }: StatusBadgeProps) {
  return (
    <span className={`admin-badge ${published ? 'admin-badge--published' : 'admin-badge--draft'}`}>
      {published ? 'Publié' : 'Brouillon'}
    </span>
  )
}

export default StatusBadge
