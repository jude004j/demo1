import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle2 } from 'lucide-react';
import { ESTATEX_CONFIG } from '../data/config';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { isValidEmail, isValidPhone } from '../utils/formatters';
import { apiFetch } from '../services/api';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const isSellIntent = searchParams.get('intent') === 'sell';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    inquiryType: isSellIntent ? 'Sell / List a Property' : 'Buy a Property',
    location: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      inquiryType: isSellIntent ? 'Sell / List a Property' : 'Buy a Property',
    }));
  }, [isSellIntent]);

  const whatsappUrl = buildWhatsAppUrl(
    isSellIntent
      ? 'Hello EstateX, I would like to discuss listing my property in Chennai.'
      : 'Hello EstateX, I would like to speak with a Chennai property advisor.'
  );

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidPhone(form.phone)) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please share a brief note (at least 10 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitting(true);

    try {
      const source =
        form.inquiryType === 'Sell / List a Property' ? 'sell_enquiry' : 'contact_form';

      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: {
          customerName: form.name.trim(),
          customerEmail: form.email.trim(),
          customerPhone: form.phone.trim(),
          source,
          inquiryType: form.inquiryType,
          preferredLocation: form.location.trim(),
          message: form.message.trim(),
        },
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit your enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F8F9] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-3">
            {isSellIntent ? 'List With EstateX' : 'Contact Us'}
          </p>
          <h1 className="text-[36px] sm:text-[46px] leading-[1.12] text-[#14171A] max-w-2xl mb-4">
            {isSellIntent
              ? 'Present your Chennai property to qualified buyers.'
              : 'Connect with our Chennai advisory team.'}
          </h1>
          <p className="text-[16px] leading-relaxed text-[#525860] max-w-2xl">
            {isSellIntent
              ? 'Share your property details below for a confidential market valuation and bespoke representation plan.'
              : 'Whether you are arranging private viewings, exploring a lease, or seeking neighborhood guidance, we respond within one business day.'}
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Contact Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border border-[#2D537E]/30 bg-[#F7F8F9] p-8 sm:p-10 space-y-4">
                <div className="inline-flex items-center gap-2.5 text-[#2D537E] font-semibold text-[16px]">
                  <CheckCircle2 className="w-5 h-5" />
                  Enquiry Received
                </div>
                <h2 className="text-[28px] text-[#14171A]">
                  Thank you for reaching out, {form.name}.
                </h2>
                <p className="text-[15px] leading-relaxed text-[#4A5058]">
                  Our advisory desk has received your <strong>{form.inquiryType}</strong>{' '}
                  enquiry. A senior advisor will contact you at{' '}
                  <strong>{form.phone}</strong> or <strong>{form.email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: '',
                      email: '',
                      phone: '',
                      inquiryType: isSellIntent ? 'Sell / List a Property' : 'Buy a Property',
                      location: '',
                      message: '',
                    });
                  }}
                  className="text-[14px] font-medium text-[#2D537E] hover:underline cursor-pointer pt-2"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contact-name" className="block text-[13px] font-medium text-[#14171A] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Arvind Narayanan"
                      className="w-full px-4 py-3 text-[14.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                    />
                    {errors.name && (
                      <p className="text-[12.5px] text-[#B91C1C] mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-[13px] font-medium text-[#14171A] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 text-[14.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="text-[12.5px] text-[#B91C1C] mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contact-phone" className="block text-[13px] font-medium text-[#14171A] mb-1.5">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+91 98400 00000"
                      className="w-full px-4 py-3 text-[14.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="text-[12.5px] text-[#B91C1C] mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-type" className="block text-[13px] font-medium text-[#14171A] mb-1.5">
                      Inquiry Type
                    </label>
                    <select
                      id="contact-type"
                      value={form.inquiryType}
                      onChange={(e) => handleChange('inquiryType', e.target.value)}
                      className="w-full px-4 py-3 text-[14.5px] border border-[#D1D5DB] bg-white focus:border-[#2D537E] focus:outline-none cursor-pointer"
                    >
                      <option>Buy a Property</option>
                      <option>Rent a Residence</option>
                      <option>Sell / List a Property</option>
                      <option>General Advisory</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-location" className="block text-[13px] font-medium text-[#14171A] mb-1.5">
                    Preferred Chennai Neighborhood (Optional)
                  </label>
                  <input
                    id="contact-location"
                    type="text"
                    value={form.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    placeholder="e.g. Boat Club Road, Adyar, Besant Nagar, ECR"
                    className="w-full px-4 py-3 text-[14.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[13px] font-medium text-[#14171A] mb-1.5">
                    How can we help? *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder="Share your requirements, preferred configuration, timeline, or property details..."
                    className="w-full px-4 py-3 text-[14.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none resize-y"
                  />
                  {errors.message && (
                    <p className="text-[12.5px] text-[#B91C1C] mt-1">{errors.message}</p>
                  )}
                </div>

                {submitError && (
                  <p className="text-[13px] text-[#B91C1C] bg-red-50 border border-red-200 px-4 py-2.5">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#2D537E] hover:bg-[#213E60] disabled:opacity-60 text-white text-[14.5px] font-medium px-8 py-3.5 transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>

          {/* Office Information & WhatsApp */}
          <aside className="lg:col-span-5 space-y-8">
            <div className="border border-[#E5E7EB] bg-[#F7F8F9] p-8 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-2">
                  Chennai Flagship Office
                </p>
                <h2 className="text-[24px] text-[#14171A]">Visit or Reach Us Directly</h2>
              </div>

              <div className="space-y-5 text-[14.5px] text-[#4A5058]">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#2D537E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#14171A] mb-0.5">Office Address</p>
                    <p className="leading-relaxed">{ESTATEX_CONFIG.officeAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#2D537E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#14171A] mb-0.5">Telephone &amp; Mobile</p>
                    <p>
                      <a
                        href={`tel:${ESTATEX_CONFIG.phoneDisplay.replace(/\s+/g, '')}`}
                        className="hover:text-[#14171A]"
                      >
                        {ESTATEX_CONFIG.phoneDisplay}
                      </a>{' '}
                      ·{' '}
                      <a
                        href={`tel:${ESTATEX_CONFIG.mobileDisplay.replace(/\s+/g, '')}`}
                        className="hover:text-[#14171A]"
                      >
                        {ESTATEX_CONFIG.mobileDisplay}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#2D537E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#14171A] mb-0.5">Email</p>
                    <a
                      href={`mailto:${ESTATEX_CONFIG.email}`}
                      className="hover:text-[#14171A]"
                    >
                      {ESTATEX_CONFIG.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#2D537E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#14171A] mb-0.5">Advisory Hours</p>
                    <p>{ESTATEX_CONFIG.officeHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB]">
                <p className="text-[13.5px] text-[#525860] mb-3">
                  Prefer an instant conversation with an advisor?
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#14171A] hover:bg-[#262B31] text-white text-[14px] font-medium py-3 px-4 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message on WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
