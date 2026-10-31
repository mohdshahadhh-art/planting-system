import React, { useState } from 'react';
import { X, ExternalLink, Key, Check, AlertCircle, ArrowRight } from 'lucide-react';
import { getGoogleClientId, setGoogleClientId, signInWithRealGoogleOAuth, signInWithDemoGoogle } from '../utils/googleAuth';
import { playWaterSound, playSuccessSound, playGentleTap } from '../utils/audioUtils';

export default function GoogleAuthModal({ isOpen, onClose, onLoginSuccess, isDarkMode }) {
  const [clientIdInput, setClientIdInput] = useState(() => getGoogleClientId());
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  if (!isOpen) return null;

  const handleSaveAndRealLogin = async (e) => {
    e?.preventDefault();
    setErrorMsg(null);

    const trimmed = clientIdInput.trim();
    if (!trimmed) {
      setErrorMsg('Please paste your Google OAuth Client ID or choose demo sign-in below.');
      return;
    }

    setGoogleClientId(trimmed);
    setIsConnecting(true);

    try {
      playWaterSound();
      const realProfile = await signInWithRealGoogleOAuth();
      playSuccessSound();
      onLoginSuccess(realProfile);
      onClose();
    } catch (err) {
      console.warn('Real Google OAuth error:', err);
      if (err.message === 'MISSING_CLIENT_ID') {
        setErrorMsg('Please enter a valid Google Client ID.');
      } else if (err.message === 'GOOGLE_SDK_NOT_LOADED') {
        setErrorMsg('Google SDK is still loading. Please check your internet connection and retry.');
      } else {
        setErrorMsg(`Google returned an error: ${err.message}. Make sure http://localhost:5173 is added to Authorized JavaScript Origins in Google Cloud Console.`);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDemoLogin = async () => {
    playWaterSound();
    setIsConnecting(true);
    try {
      const demoProfile = await signInWithDemoGoogle();
      playSuccessSound();
      onLoginSuccess(demoProfile);
      onClose();
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#18201a] border border-[#e8e4dc] dark:border-[#2a342d] rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl text-[#242622] dark:text-[#faf8f5] flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#eee9df] dark:border-[#263128] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <div>
              <h2 className="text-xl font-serif font-bold text-[#1a3324] dark:text-[#faf8f5]">
                Real Google OAuth Setup
              </h2>
              <p className="text-xs text-[#736c5f] dark:text-[#9ea39a]">
                Connect genuine accounts.google.com authentication
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full border border-[#ded8cc] dark:border-[#2a342d] hover:border-[#2d5a3f] text-[#736c5f] hover:text-[#1a3324] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 text-xs">
          
          <div className="p-3.5 rounded-2xl bg-[#faf8f5] dark:bg-[#121614] border border-[#e8e4dc] dark:border-[#263128] space-y-2">
            <h4 className="font-semibold text-[#1a3324] dark:text-[#faf8f5] flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#2d5a3f] dark:text-[#74c69d]" />
              <span>How Real Google Sign-In Works</span>
            </h4>
            <p className="text-[#635d51] dark:text-[#9ea39a] leading-relaxed">
              Google requires every application to have an authorized <strong>OAuth Client ID</strong> to open the live Google account chooser popup.
            </p>

            <div className="pt-1.5 space-y-1 text-[11px] text-[#736c5f] dark:text-[#9ea39a]">
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-[#2d5a3f]">1.</span>
                <span>Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-[#2d5a3f] dark:text-[#74c69d] font-semibold underline inline-flex items-center gap-0.5">Google Cloud Console <ExternalLink className="w-2.5 h-2.5 inline" /></a></span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-[#2d5a3f]">2.</span>
                <span>Create <strong>OAuth Client ID</strong> (Application type: <em>Web application</em>).</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-[#2d5a3f]">3.</span>
                <span>Add Authorized JavaScript origin: <code className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 rounded font-mono text-[10px]">http://localhost:5173</code></span>
              </div>
            </div>
          </div>

          {/* Client ID Form */}
          <form onSubmit={handleSaveAndRealLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#524c41] dark:text-[#b4baa7] mb-1">
                Enter your Google Client ID:
              </label>
              <input
                type="text"
                value={clientIdInput}
                onChange={(e) => setClientIdInput(e.target.value)}
                placeholder="xxxxxxxxx.apps.googleusercontent.com"
                className="w-full py-2.5 px-3 rounded-xl border border-[#ded8cc] dark:border-[#2a342d] bg-[#faf8f5] dark:bg-[#121614] text-xs font-mono focus:outline-none focus:border-[#2d5a3f]"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isConnecting}
              className="w-full py-2.5 px-4 bg-[#2d5a3f] hover:bg-[#234731] text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
            >
              <span>{isConnecting ? 'Opening Google Popup...' : 'Launch Live Google Sign-In Popup'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Or instant test */}
          <div className="pt-3 border-t border-[#eee9df] dark:border-[#263128] text-center space-y-2">
            <p className="text-[11px] text-[#736c5f] dark:text-[#9ea39a]">
              Don't have a Google Cloud Console account right now?
            </p>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isConnecting}
              className="w-full py-2 px-3 border border-[#ded8cc] dark:border-[#2a342d] hover:border-[#2d5a3f] text-[#242622] dark:text-[#faf8f5] rounded-xl text-xs font-medium cursor-pointer transition-colors"
            >
              Test with Instant Demo Account
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
