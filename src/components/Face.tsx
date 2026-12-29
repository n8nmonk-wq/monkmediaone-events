import Icon from '@/components/Icon'

/** What a button looks like: its words, and a small light that fills it when it is pointed at. Goes inside a link or button with the class `btn`. */
export default function Face({ children, icon = 'right' }: { children: string; icon?: string }) {
  return (
    <>
      <span className='btn-say' data-say={children}>
        <span>{children}</span>
      </span>
      <span className='btn-go' aria-hidden='true'>
        <Icon name={icon} />
        <Icon name={icon} />
      </span>
    </>
  )
}
