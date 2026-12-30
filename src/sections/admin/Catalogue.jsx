import { useState } from 'react'
import { Field, Save, numeric } from '../../components/Fields'
import { units } from '../../data/products'
import { useShop } from '../../hooks/useShop'
import { kg } from '../../utils/harvest'

function options(input, numbers = false) {
  const list = input.split(',').map(value => value.trim()).filter(Boolean)
  if (!list.length) throw new Error('Enter at least one option.')
  if (numbers && list.some(item => !Number.isSafeInteger(Number(item)) || Number(item) <= 0)) {
    throw new Error('Enter positive whole numbers, separated by commas.')
  }
  return [...new Set(numbers ? list.map(Number) : list)]
}

function Editor({ product }) {
  const { update, harvest } = useShop()
  const [notice, setNotice] = useState('')
  const fresh = product.id === 'fresh'
  const bags = product.id === 'bags'

  function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const changes = {
        name: values.name.trim(), description: values.description.trim(), image: values.image.trim(),
        enabled: values.enabled === 'on', price: values.price === '' ? '' : Number(values.price),
      }
      if (!changes.name || !changes.description) throw new Error('Name and description are required.')
      if (changes.image && !/^(?:https?:\/\/|\/(?!\/)|\.?\.?\/|[\w-]+[/.])/i.test(changes.image)) {
        throw new Error('Use a local path or an HTTP(S) image URL.')
      }
      if (fresh) changes.weights = options(values.weights, true)
      else Object.assign(changes, { stock: values.stock === '' ? null : Number(values.stock), specs: values.specs.trim() })
      if (bags) Object.assign(changes, {
        sizes: options(values.sizes), packs: options(values.packs, true), material: values.material.trim(),
      })
      update(data => ({ ...data, products: data.products.map(item => item.id === product.id ? { ...item, ...changes } : item) }))
      setNotice('Product updated.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  return <details className="panel">
    <summary>{product.name} {!product.enabled && <span className="disabled-tag">Disabled</span>}</summary>
    <form onSubmit={submit} onChange={() => setNotice('')}>
      <div className="admin-fields">
        <Field label={fresh ? 'Product name / variety' : 'Product name'} name="name" required maxLength={100} defaultValue={product.name}/>
        <Field label={'Price in INR per ' + units[product.id]} type="number" name="price" min="0" step=".01"
          defaultValue={product.price}/>
        <Field label="Description" name="description" multiline required maxLength={500} defaultValue={product.description}/>
        <Field label="Image path or URL" name="image" defaultValue={product.image}
          help="Use a public image URL or a path such as /images/fresh.webp."/>
        {fresh ? <>
          <Field label="Pack weights in grams" name="weights" required defaultValue={product.weights.join(', ')}
            help="Separate whole gram weights with commas."/>
          <p>Available weight is {kg(harvest.stock)}. <a href="#harvest">Manage stock by batch</a>.</p>
        </> : <>
          <Field label={bags ? 'Stock (packs)' : 'Stock (units)'} name="stock" {...numeric} min={0} max={99999999} required={false}
            defaultValue={product.stock ?? ''} placeholder="Available" help="Leave blank to show Available and confirm stock by message. Enter zero when sold out."/>
          <Field label="Specifications" name="specs" multiline maxLength={500} defaultValue={product.specs}/>
        </>}
        {bags && <>
          <Field label="Bag sizes" name="sizes" required defaultValue={product.sizes.join(', ')} help="Separate sizes with commas."/>
          <Field label="Bags per pack" name="packs" required defaultValue={product.packs.join(', ')} help="Separate whole numbers with commas."/>
          <Field label="Material" name="material" defaultValue={product.material}/>
        </>}
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm font-semibold">
        <input type="checkbox" name="enabled" defaultChecked={product.enabled}/>Enable ordering for this product
      </label>
      <Save notice={notice}>Save product</Save>
    </form>
  </details>
}

export default function Catalogue() {
  const { products } = useShop()
  return <section id="catalogue">
    <h2>Product management</h2>
    <p>Set pack options and stock for each product. Leave a price blank to hide it on the storefront.</p>
    {products.map(product => <Editor key={product.id} product={product}/>)}
  </section>
}
