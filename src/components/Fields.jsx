export function Field({ label, help, multiline = false, ...props }) {
  const Control = multiline ? 'textarea' : 'input'
  return <label className="field">
    <span>{label}</span>
    <Control {...props}/>
    {help && <small>{help}</small>}
  </label>
}

export function Save({ children = 'Save changes', notice }) {
  return <div className="save-row">
    <button type="submit" className="button">{children}</button>
    <span role="status">{notice}</span>
  </div>
}

export const numeric = { type: 'number', min: 1, step: 1, required: true }
export const stockField = { ...numeric, min: 0, step: 0.001, max: 999999999 }
export const shelfField = { ...numeric, max: 999999 }
