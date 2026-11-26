import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { instructions } from '../data/campaigns.js'

export function Dialog({ kind, onClose, onRestart, onStart }) {
  const ref = useRef(null)
  const isHelp = kind === 'help'

  useEffect(() => {
    if (kind && !ref.current.open) ref.current.showModal()
    if (!kind && ref.current.open) ref.current.close()
  }, [kind])

  return (
    <dialog ref={ref} className={`popup popup-${kind ?? 'closed'}`} aria-labelledby="dialog-title" onCancel={onClose}
      onClick={event => { if (event.target === ref.current) onClose() }}>
      {kind ? (
        <div className="popup-content">
          <header className="popup-heading">
            <h2 id="dialog-title">{isHelp ? '玩法说明' : '再投一世'}</h2>
            <button type="button" className="icon-button" aria-label="关闭" onClick={onClose}><X size={21} /></button>
          </header>
          {isHelp ? (
            <div className="help-copy">
              <ol>{instructions.map(text => <li key={text}>{text}</li>)}</ol>
              <button type="button" className="primary" onClick={onClose}>知道了</button>
            </div>
          ) : (
            <div className="help-copy">
              <p>重新抽取这条出身线的家庭，会覆盖这一世的进度；也可能抽到同一种家庭。也可以先回到投生簿，另选朝代与年号。</p>
              <div className="restart-actions">
                <button type="button" className="outline" onClick={onClose}>取消</button>
                <button type="button" className="outline" onClick={onStart}>回到投生簿</button>
                <button type="button" className="primary" onClick={onRestart}>重新投生</button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  )
}
