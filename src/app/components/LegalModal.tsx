import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Button } from './ui/button';
import { ShieldCheck, FileText, Lock, Eye, AlertCircle } from 'lucide-react';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'privacy' | 'terms';
}

export function LegalModal({ isOpen, onClose, initialTab = 'privacy' }: LegalModalProps) {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] rounded-3xl bg-white p-0 border-4 border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Header Band */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-2xl text-white">
              {activeTab === 'privacy' ? <ShieldCheck className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
            </div>
            <div>
              <DialogTitle className="text-2xl font-black text-white tracking-tight">
                {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-xs font-semibold">
                Effective Date: July 2026 • Social Media Analytics Dashboard
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as 'privacy' | 'terms')} className="w-full">
            <TabsList className="grid grid-cols-2 mb-6 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <TabsTrigger value="privacy" className="rounded-xl py-2.5 text-xs font-extrabold flex items-center justify-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <Lock className="w-3.5 h-3.5" />
                Privacy Policy
              </TabsTrigger>
              <TabsTrigger value="terms" className="rounded-xl py-2.5 text-xs font-extrabold flex items-center justify-center gap-2 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                <FileText className="w-3.5 h-3.5" />
                Terms of Service
              </TabsTrigger>
            </TabsList>

            {/* Privacy Policy Content */}
            <TabsContent value="privacy" className="space-y-4 text-slate-700 text-xs leading-relaxed font-medium">
              <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded-2xl text-blue-900 font-bold flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p>
                  Your privacy is paramount. Social Media Analytics Dashboard operates on a client-side architecture where OAuth tokens and statistics remain securely stored inside your own web browser.
                </p>
              </div>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">1. Information We Collect</h3>
                <p>
                  When you use our dashboard to link your <strong>YouTube</strong>, <strong>Instagram</strong>, or <strong>TikTok</strong> accounts, we interact directly with official platform APIs (Google OAuth / YouTube Data API v3, Instagram Graph API, TikTok Display API). We collect only read-only performance statistics such as subscriber/follower counts, view counts, engagement rates, and post counts.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">2. How Data is Used & Stored</h3>
                <p>
                  All authentication tokens, Client IDs, and cached metric snapshots are stored exclusively within your browser's local storage (<code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">localStorage</code>). We do <strong>NOT</strong> transmit, store, or sell your OAuth access tokens or account credentials to external third-party servers.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">3. Third-Party API Policies</h3>
                <p>
                  Our dashboard complies strictly with developer terms and privacy policies of third-party platforms:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li><strong>YouTube API Services</strong>: Subject to Google Privacy Policy (<a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="text-blue-600 underline">policies.google.com/privacy</a>).</li>
                  <li><strong>Instagram Graph API</strong>: Subject to Meta Privacy Policy (<a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noreferrer" className="text-blue-600 underline">facebook.com/privacy/policy</a>).</li>
                  <li><strong>TikTok Display API</strong>: Subject to TikTok Privacy Policy (<a href="https://www.tiktok.com/legal/privacy-policy" target="_blank" rel="noreferrer" className="text-blue-600 underline">tiktok.com/legal/privacy-policy</a>).</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">4. User Rights & Data Removal</h3>
                <p>
                  You can instantly revoke authorization or delete stored tokens at any time by clicking "Disconnect" on any social platform card, or by clearing your browser cache.
                </p>
              </section>
            </TabsContent>

            {/* Terms of Service Content */}
            <TabsContent value="terms" className="space-y-4 text-slate-700 text-xs leading-relaxed font-medium">
              <div className="bg-purple-50 border-2 border-purple-200 p-4 rounded-2xl text-purple-900 font-bold flex items-start gap-2">
                <FileText className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                <p>
                  By accessing or connecting accounts to Social Media Analytics Dashboard, you agree to comply with these Terms of Service.
                </p>
              </div>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">1. Acceptance of Terms</h3>
                <p>
                  By using this application, you confirm that you have read, understood, and agreed to be bound by these Terms of Service and applicable platform developer policies.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">2. Authorized Account Use</h3>
                <p>
                  You represent and warrant that you own or have explicit authorization to access the YouTube channels, Instagram accounts, or TikTok profiles connected to this dashboard. Unauthorized access to third-party accounts is strictly prohibited.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">3. API Limitations & Availability</h3>
                <p>
                  Analytics metrics displayed on the dashboard rely on third-party REST APIs. We make no guarantee of uninterrupted availability, as API responses depend on platform rate limits, maintenance, or developer quota restrictions.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">4. Limitation of Liability</h3>
                <p>
                  The application is provided "as is" without warranty of any kind. The creators of this dashboard are not liable for rate limiting, token expiration, or data discrepancies provided by third-party APIs.
                </p>
              </section>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <span className="text-[11px] font-bold text-slate-400">Social Analytics Dashboard • Legal Documentation</span>
          <Button onClick={onClose} className="bg-slate-900 hover:bg-black text-white font-extrabold text-xs px-6 py-2 rounded-xl">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
