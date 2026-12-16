import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail, Send } from "lucide-react";
import { PROFILE } from "../../data/profile";

export function ContactSection({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [projectTopic, setProjectTopic] = useState("");
  const [brief, setBrief] = useState("");

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleComposeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      projectTopic.trim() || `Project Inquiry from ${senderName.trim() || "Visitor"}`
    );
    const body = encodeURIComponent(
      `Hi Manikanda Prabu,\n\n${brief.trim()}\n\n— ${senderName.trim() || "Sent via Portfolio"}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/12 bg-gradient-to-b from-[#08090B] to-[#050608] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[11px] tracking-[0.26em] text-[#C6A46A]">
            06 / CONTACT
          </span>
          <span className="h-px flex-1 bg-white/12" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-[clamp(3rem,6.8vw,6rem)] font-medium leading-[0.94] tracking-[-0.02em] text-[#F3F0E9]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={reducedMotion ? false : { y: "100%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  HAVE AN IDEA?
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block italic font-normal text-[#C6A46A]"
                  initial={reducedMotion ? false : { y: "100%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  LET&apos;S BUILD IT.
                </motion.span>
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base font-light leading-relaxed text-[#92949A]">
              Open to software engineering internships, creative 3D web
              collaborations, and ambitious full-stack product builds.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${PROFILE.email}`}
                className="group inline-flex items-center gap-3 rounded-full bg-[#C6A46A] px-7 py-3.5 font-mono text-[11px] tracking-[0.22em] text-[#08090B] transition-all duration-300 hover:bg-[#DEC08A]"
              >
                <Mail className="h-4 w-4" />
                <span>START A CONVERSATION</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111216] px-6 py-3.5 font-mono text-[11px] tracking-[0.2em] text-[#F3F0E9] transition-colors duration-300 hover:border-[#C6A46A]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C6A46A]" />
                    <span className="text-[#C6A46A]">EMAIL COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>COPY EMAIL</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setComposerOpen((v) => !v)}
                className="font-mono text-[11px] tracking-[0.2em] text-[#92949A] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F3F0E9]"
              >
                {composerOpen ? "CLOSE BRIEF" : "COMPOSE BRIEF"}
              </button>
            </div>
          </div>

          <div className="divide-y divide-white/12 border-y border-white/12 lg:col-span-5">
            <a
              href={`mailto:${PROFILE.email}`}
              className="group flex items-center justify-between py-5 transition-colors hover:text-[#C6A46A]"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#92949A]">
                  EMAIL
                </p>
                <p className="mt-1 font-serif text-xl text-[#F3F0E9] group-hover:text-[#C6A46A] sm:text-2xl">
                  {PROFILE.email}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#92949A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6A46A]" />
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-5 transition-colors hover:text-[#C6A46A]"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#92949A]">
                  GITHUB
                </p>
                <p className="mt-1 font-serif text-xl text-[#F3F0E9] group-hover:text-[#C6A46A] sm:text-2xl">
                  github.com/{PROFILE.handle}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#92949A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6A46A]" />
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-5 transition-colors hover:text-[#C6A46A]"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#92949A]">
                  LINKEDIN
                </p>
                <p className="mt-1 font-serif text-xl text-[#F3F0E9] group-hover:text-[#C6A46A] sm:text-2xl">
                  S. S. Manikanda Prabu
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#92949A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6A46A]" />
            </a>
          </div>
        </div>

        <AnimatePresence>
          {composerOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleComposeSubmit}
              className="mt-12 overflow-hidden border border-white/12 bg-[#111216] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[10px] tracking-[0.22em] text-[#92949A]"
                  >
                    YOUR NAME
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="mt-2 w-full border-b border-white/15 bg-transparent py-2.5 text-sm text-[#F3F0E9] placeholder-[#92949A]/50 focus:border-[#C6A46A] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block font-mono text-[10px] tracking-[0.22em] text-[#92949A]"
                  >
                    SUBJECT / OPPORTUNITY
                  </label>
                  <input
                    id="contact-topic"
                    type="text"
                    required
                    value={projectTopic}
                    onChange={(e) => setProjectTopic(e.target.value)}
                    placeholder="SWE Internship / Creative Web Build"
                    className="mt-2 w-full border-b border-white/15 bg-transparent py-2.5 text-sm text-[#F3F0E9] placeholder-[#92949A]/50 focus:border-[#C6A46A] focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-6">
                <label
                  htmlFor="contact-brief"
                  className="block font-mono text-[10px] tracking-[0.22em] text-[#92949A]"
                >
                  PROJECT BRIEF OR MESSAGE
                </label>
                <textarea
                  id="contact-brief"
                  rows={3}
                  required
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Share timeline, scope, or role details..."
                  className="mt-2 w-full border-b border-white/15 bg-transparent py-2.5 text-sm text-[#F3F0E9] placeholder-[#92949A]/50 focus:border-[#C6A46A] focus:outline-none"
                />
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C6A46A] px-6 py-2.5 font-mono text-[11px] tracking-[0.2em] text-[#08090B] transition-colors hover:bg-[#DEC08A]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>OPEN IN MAIL CLIENT</span>
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
