'use client';
import Icon from '@/components/ui/Icon';
import { useState } from 'react';
import Reveal from '@/components/ui/Reveal';
import { CONTACT_INFO, CONTACT_SOCIAL_LINKS } from '../../data/siteConfig';

export default function Contact() {
  const [status, setStatus] = useState({ text: '', type: '' });
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus({ text: '', type: '' });
    const form = e.target;
    const payload = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ text: data.error || 'Something went wrong. Please try again.', type: 'error' });
        return;
      }
      setStatus({ text: "Message sent. I'll get back to you soon.", type: 'success' });
      form.reset();
    } catch {
      setStatus({ text: 'Network error. Please email me directly.', type: 'error' });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="section section-alt" id="contact">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Contact</p>
            <h2 className="section-title">Let&apos;s build something <em>reliable.</em></h2>
          </div>
          <p className="section-desc">
            Open to System Engineer, DevOps, and infrastructure-focused opportunities.
          </p>
        </div>

        <div className="contact-grid">
          <Reveal>
            <div className="contact-left">
              <p className="contact-lead">
                If you have a role, project, or collaboration in mind, I&apos;d be glad to hear from you.
                I&apos;m especially interested in work involving Linux systems, automation, containers, and deployment.
              </p>

              <div className="contact-cards">
                <a className="contact-card" href={`mailto:${CONTACT_INFO.email}`}>
                  <div className="contact-card-icon"><Icon name="fas fa-envelope" /></div>
                  <div>
                    <p className="contact-card-label">Email</p>
                    <p className="contact-card-value">{CONTACT_INFO.email}</p>
                  </div>
                </a>
                <a className="contact-card" href={`tel:${CONTACT_INFO.phone}`}>
                  <div className="contact-card-icon"><Icon name="fas fa-phone" /></div>
                  <div>
                    <p className="contact-card-label">Phone</p>
                    <p className="contact-card-value">{CONTACT_INFO.phone}</p>
                  </div>
                </a>
              </div>

              <div className="contact-socials">
                {CONTACT_SOCIAL_LINKS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="social-btn">
                    <Icon name={s.icon} />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="name">Name</label>
                  <input id="name" name="name" type="text" placeholder="Your name" required />
                </div>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" placeholder="you@example.com" required />
                </div>
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" rows={6} placeholder="Tell me about the role or project..." required />
              </div>
              <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
                <label htmlFor="website">Website</label>
                <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="form-footer">
                <button type="submit" className="btn btn-primary" disabled={sending}>
                  <Icon name={sending ? 'fas fa-spinner fa-spin' : 'fas fa-paper-plane'} />
                  {sending ? 'Sending...' : 'Send message'}
                </button>
                {status.text && <p className={`form-status ${status.type}`}>{status.text}</p>}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
