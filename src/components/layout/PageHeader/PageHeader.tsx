import type { ReactNode } from 'react'

import './PageHeader.css'

interface PageHeaderProps {
  title: string
  children?: ReactNode
}

/** Bandeau bleu nuit en haut des pages intérieures de la vitrine. */
function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__inner">
        <h1>{title}</h1>
        {children && <p className="page-header__intro">{children}</p>}
      </div>
    </header>
  )
}

export default PageHeader
