import { contact, instagram } from '../data/portfolio'
import { Icon } from './Icon'

/**
 * Closing invitation on every story page. Deep-linked visitors often never
 * reach the homepage contact block, so the three channels travel with them.
 */
export const EnquireStrip = () => (
  <section className="cat-container cat-enquire" aria-labelledby="cat-enquire-title">
    <div className="cat-enquire-intro">
      <p className="eyebrow" data-reveal>
        Commissions &amp; collaborations
      </p>
      <h2 className="cat-enquire-title" id="cat-enquire-title" data-reveal>
        Have a story worth <em>keeping?</em>
      </h2>
    </div>

    <ul className="cat-enquire-list" data-reveal>
      <li>
        <a href={contact.href}>
          <span className="cat-enquire-label">Email</span>
          <span className="cat-enquire-value">{contact.email}</span>
          <Icon name="arrow-up-right" size={13} />
        </a>
      </li>
      <li>
        <a href={contact.whatsapp} target="_blank" rel="noreferrer">
          <span className="cat-enquire-label">WhatsApp</span>
          <span className="cat-enquire-value">{contact.whatsappLabel}</span>
          <Icon name="arrow-up-right" size={13} />
        </a>
      </li>
      <li>
        <a href={instagram.url} target="_blank" rel="noreferrer">
          <span className="cat-enquire-label">Instagram</span>
          <span className="cat-enquire-value">{instagram.handle}</span>
          <Icon name="arrow-up-right" size={13} />
        </a>
      </li>
    </ul>
  </section>
)
