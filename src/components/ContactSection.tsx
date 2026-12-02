import { contact, instagram } from '../data/portfolio'
import { Icon } from './Icon'

export const ContactSection = () => (
  <section className="contact" id="contact" aria-labelledby="contact-title">
    <div className="contact-inner">
      <p className="eyebrow" data-reveal>
        Commissions &amp; collaborations
      </p>
      <h2 className="display contact-title" id="contact-title" data-lines>
        <span className="line">
          <span className="line-inner">Have a story </span>
        </span>
        <span className="line">
          <span className="line-inner">
            to <em>tell?</em>{' '}
          </span>
        </span>
      </h2>

      <div className="contact-bottom">
        <p className="contact-lede" data-reveal>
          Tell me about the moment you want to keep — a portrait, a wedding, a night of
          music, a product in the right light. Write to me directly, or say hello on
          Instagram.
        </p>
        <div className="contact-actions" data-reveal>
          <a className="button" href={contact.href}>
            <span>Start a conversation</span>
            <Icon name="arrow-up-right" size={15} />
          </a>
          <ul className="contact-list">
            <li>
              <a href={contact.href}>
                <span className="contact-list-label">Email</span>
                <span className="contact-list-value">{contact.email}</span>
                <Icon name="arrow-up-right" size={13} />
              </a>
            </li>
            <li>
              <a href={contact.whatsapp} target="_blank" rel="noreferrer">
                <span className="contact-list-label">WhatsApp</span>
                <span className="contact-list-value">{contact.whatsappLabel}</span>
                <Icon name="arrow-up-right" size={13} />
              </a>
            </li>
            <li>
              <a href={instagram.url} target="_blank" rel="noreferrer">
                <span className="contact-list-label">Instagram</span>
                <span className="contact-list-value">{instagram.handle}</span>
                <Icon name="arrow-up-right" size={13} />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
)
