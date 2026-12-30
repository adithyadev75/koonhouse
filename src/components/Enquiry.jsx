import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Copy, Check, MessageCircle, X } from 'lucide-react'
import { chatLink, contactNumber, generalMessage, instagramProfile } from '../utils/orders'
import { useShop } from '../hooks/useShop'
import { WhatsAppIcon } from './Brand'

const Enquiry = createContext(null)
export const useEnquiry = () => useContext(Enquiry)

export function EnquiryProvider({ children }) {
  const { business } = useShop()
  const [preview, setPreview] = useState(null)
  function open(message, productId) {
    const url = chatLink(business, message, productId)
    if (url) window.open(url, '_blank', 'noopener,noreferrer')
    else setPreview(message)
  }
  return <Enquiry.Provider value={open}>
    {children}
    {preview && <Preview message={preview} dismiss={() => setPreview(null)} />}
  </Enquiry.Provider>
}

function Preview({ message, dismiss }) {
  const { business } = useShop()
  const instagram = instagramProfile(business)
  const dialog = useRef(null)
  const content = useRef(null)
  const [status, setStatus] = useState('')
  useEffect(() => {
    const current = dialog.current
    current.showModal()
    return () => current.close()
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Copied')
    } catch {
      content.current.select()
      setStatus('Text selected. Copy it using your device.')
    }
  }
  return <dialog className="preview" aria-labelledby="preview-heading" ref={dialog}
    onCancel={dismiss} onClick={event => { if (event.target === dialog.current) dismiss() }}>
    <div className="p-5 sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h2 id="preview-heading" className="text-2xl">Your enquiry</h2>
        <button className="icon-button" aria-label="Close enquiry" onClick={dismiss}><X /></button>
      </div>
      <p className="mt-2 text-sm leading-relaxed">WhatsApp is unavailable for this enquiry. {instagram
        ? 'Copy your message and send it to us on Instagram.'
        : 'You can copy your message to send later.'}</p>
      <textarea ref={content} aria-label="Enquiry message" readOnly value={message} className="my-5 block w-full" />
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={copy} className="button">{status === 'Copied' ? <Check size={18}/> : <Copy size={18} />}Copy message</button>
        {instagram && <a className="button outline-button" href={instagram} target="_blank" rel="noreferrer">Open Instagram</a>}
        <span className="text-sm" role="status">{status}</span>
      </div>
    </div>
  </dialog>
}

export function ContactIcon({ productId, size = 21 }) {
  const { business } = useShop()
  return contactNumber(business, productId)
    ? <WhatsAppIcon size={size}/>
    : <MessageCircle size={size} aria-hidden="true"/>
}

export function ChatButton({ children = 'Order on WhatsApp', className = '', bulk = false, onClick, ...props }) {
  const open = useEnquiry()
  const { business } = useShop()
  const fallback = bulk ? 'Enquire about bulk orders' : 'Order enquiry'
  return <button className={'button ' + className} {...props}
    onClick={() => { onClick?.(); open(generalMessage(bulk)) }}>
    <ContactIcon />{contactNumber(business) ? children : fallback}
  </button>
}
