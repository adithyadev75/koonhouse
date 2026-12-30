import { useState } from 'react'
import { useShop } from '../../hooks/useShop'
import { Field, Save, shelfField } from '../../components/Fields'
import { validPhone, instagramProfile } from '../../utils/orders'

export default function Settings() {
  const { business, products, update } = useShop()
  const [notice, setNotice] = useState('')

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = key => form.get(key).trim()
    const productPhones = Object.fromEntries(products.map(({ id }) => [id, value(id)]))
    const whatsapp = value('whatsapp')
    const instagram = value('instagram')
    if ([whatsapp, ...Object.values(productPhones)].some(phone => phone && !validPhone(phone))) {
      setNotice('Use 7 to 15 digits including country code. Omit +, spaces and leading zeroes.')
      return
    }
    if (instagram && !instagramProfile({ instagram })) {
      setNotice('Enter an Instagram profile URL beginning with https://www.instagram.com/ or clear the field.')
      return
    }
    update(data => ({ ...data, business: {
      ...data.business, whatsapp: whatsapp || null, productPhones, instagram,
      shelfLife: value('shelfLife') ? Number(value('shelfLife')) : '',
      hours: value('hours'), location: value('location'), delivery: value('delivery'), storage: value('storage'),
    } }))
    setNotice('Business settings saved.')
  }

  return <section id="settings">
    <h2>Business settings</h2>
    <form className="panel" onSubmit={submit} onChange={() => setNotice('')}>
      <h3>WhatsApp enquiries</h3>
      <p>Include the country code and digits only. A blank product number uses the main number. Without a number, customers can copy the message and contact you on Instagram.</p>
      <div className="admin-fields">
        <Field label="Main WhatsApp number" type="tel" name="whatsapp" defaultValue={business.whatsapp ?? ''}/>
        {products.map(({ id, name }) =>
          <Field key={id} label={name} type="tel" name={id} placeholder="Use main number" defaultValue={business.productPhones[id]}/>)}
      </div>
      <h3 className="mt-8">Shop details</h3>
      <div className="admin-fields">
        <Field label="Instagram profile URL" type="url" name="instagram" defaultValue={business.instagram}/>
        <Field label="Default mushroom shelf life (days)" name="shelfLife" {...shelfField} required={false}
          defaultValue={business.shelfLife} help="Only enter a validated value. Applies to new harvests."/>
        <Field label="Business location" name="location" defaultValue={business.location}/>
        <Field label="Business hours" name="hours" defaultValue={business.hours}/>
        <Field label="Delivery information for FAQs" name="delivery" multiline defaultValue={business.delivery}/>
        <Field label="Validated storage instructions" name="storage" multiline defaultValue={business.storage}/>
      </div>
      <Save notice={notice}>Save settings</Save>
    </form>
  </section>
}
