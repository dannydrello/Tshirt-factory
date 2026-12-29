import React from 'react';
import { Facebook, Instagram, MessageCircle, Phone } from 'lucide-react';

const whatsappContacts = [
  { display: '07065600739', href: 'https://wa.me/2347065600739' },
  { display: '09014453839', href: 'https://wa.me/2349014453839' },
];

const socialContacts = [
  { name: 'Instagram', handle: '@tshirtfactory.ng', href: 'https://www.instagram.com/tshirtfactory.ng/', icon: Instagram },
  { name: 'TikTok', handle: '@tshirtfactory73', href: 'https://www.tiktok.com/@tshirtfactory73', icon: MessageCircle },
  { name: 'Facebook', handle: '@tshirtfactory.ng', href: 'https://www.facebook.com/tshirtfactory.ng', icon: Facebook },
];

export const ContactPage: React.FC = () => (
  <section className="bg-zinc-950 text-white">
    <div className="border-b border-zinc-800 bg-zinc-900/50">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">Contact us</p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Let's make something great</h1>
        <p className="mx-auto mt-5 max-w-2xl leading-7 text-zinc-300">
          Contact T-Shirt Factory for product enquiries, custom branding, uniforms, and bulk orders.
        </p>
      </div>
    </div>

    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2">
      <div className="rounded-2xl border border-yellow-400/30 bg-yellow-400/5 p-7 sm:p-8">
        <Phone className="mb-5 h-9 w-9 text-yellow-400" />
        <h2 className="text-2xl font-black">WhatsApp</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Tap a number to start a WhatsApp conversation with our team.</p>
        <div className="mt-7 space-y-3">
          {whatsappContacts.map((contact) => (
            <a
              key={contact.display}
              href={contact.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl bg-yellow-400 px-5 py-4 font-black text-zinc-950 transition hover:bg-yellow-300"
            >
              <span>{contact.display}</span>
              <MessageCircle className="h-5 w-5" />
            </a>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7 sm:p-8">
        <Instagram className="mb-5 h-9 w-9 text-yellow-400" />
        <h2 className="text-2xl font-black">Follow us</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">See our latest products, designs, and updates on social media.</p>
        <div className="mt-7 space-y-3">
          {socialContacts.map(({ name, handle, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 rounded-xl border border-zinc-700 bg-zinc-950 px-5 py-4 transition hover:border-yellow-400"
            >
              <Icon className="h-5 w-5 text-yellow-400" />
              <span>
                <span className="block text-xs font-bold uppercase tracking-wider text-zinc-500">{name}</span>
                <span className="font-semibold text-white">{handle}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  </section>
);
