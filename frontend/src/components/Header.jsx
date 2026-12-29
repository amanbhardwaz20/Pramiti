import React, { useState, useRef } from 'react';
import {
  PanelLeft,
  ChevronDown,
  Check,
  Sun,
  Moon,
  SlidersHorizontal,
  Shield,
  LogOut,
  ArrowLeft,
  SquarePen,
} from 'lucide-react';
import { PERSONA_META, MODEL_OPTIONS } from '../config/themes';
import { useThemeContext } from '../context/ThemeContext';
import { Popover, GlidingList, GlidingItem, TactileButton } from './ui/primitives';

export default function Header({
  activePersona,
  onSelectPersona,
  activeModel,
  onSelectModel,
  onToggleHistory,
  onNewThread,
  onOpenPreferences,
  onOpenAdmin,
  onBackToChat,
  user,
  onLogout,
  currentView = 'chat',
}) {
  const { activeTheme, toggleTheme } = useThemeContext();
  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const personaBtnRef = useRef(null);
  const modelBtnRef = useRef(null);
  const profileBtnRef = useRef(null);

  const currentPersona = PERSONA_META[activePersona] || PERSONA_META.female_assistant;
  const currentModel =
    MODEL_OPTIONS.find((m) => m.id === activeModel) ||
    MODEL_OPTIONS.find((m) => activeModel?.includes('gemini-3.8')) ||
    MODEL_OPTIONS[0];

  const userEmail = user?.email || '';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'User';
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || user?.role === 'super_admin';

  return (
    <header className="h-13 sm:h-14 safe-top px-3 sm:px-5 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md flex items-center justify-between gap-2 shrink-0 z-30">
      {/* Left: History / New Chat */}
      <div className="flex items-center gap-1 min-w-0">
        {currentView === 'admin' ? (
          <TactileButton
            type="button"
            onClick={onBackToChat}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </TactileButton>
        ) : (
          <>
            <TactileButton
              type="button"
              onClick={onToggleHistory}
              aria-label="Open chat history"
              title="History (⌘K)"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-secondary)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <PanelLeft className="w-4 h-4" />
            </TactileButton>

            <TactileButton
              type="button"
              onClick={onNewThread}
              aria-label="New chat"
              title="New chat (⌘N)"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-secondary)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <SquarePen className="w-4 h-4" />
            </TactileButton>
          </>
        )}

        <div className="hidden sm:flex items-center gap-2 ml-1.5 pl-2.5 border-l border-[var(--border)]">
          <span className="text-sm font-semibold tracking-tight">Pramiti</span>
          {currentView === 'admin' && (
            <span className="text-[11px] font-mono-ui text-[var(--fg-muted)]">/ admin</span>
          )}
        </div>
      </div>

      {/* Center: Persona & Model Pickers */}
      {currentView === 'chat' && (
        <div className="flex items-center gap-1.5">
          {/* Persona Picker */}
          <div className="relative">
            <TactileButton
              ref={personaBtnRef}
              type="button"
              onClick={() => {
                setPersonaOpen((o) => !o);
                setModelOpen(false);
                setProfileOpen(false);
              }}
              aria-expanded={personaOpen}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: currentPersona.accent }}
              />
              <span>{currentPersona.shortName}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--fg-muted)] transition-transform duration-150 ${
                  personaOpen ? 'rotate-180' : ''
                }`}
              />
            </TactileButton>

            <Popover
              open={personaOpen}
              onClose={() => setPersonaOpen(false)}
              anchorRef={personaBtnRef}
              align="left"
              className="w-60"
            >
              <div className="px-2.5 py-1 text-[10px] font-mono-ui uppercase tracking-wider text-[var(--fg-muted)]">
                Persona
              </div>
              <GlidingList layoutId="persona-popover-hover" className="space-y-0.5">
                {Object.values(PERSONA_META).map((p) => {
                  const isSelected = p.id === activePersona;
                  return (
                    <GlidingItem
                      key={p.id}
                      active={isSelected}
                      onClick={() => {
                        onSelectPersona(p.id);
                        setPersonaOpen(false);
                      }}
                      className="px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: p.accent }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[var(--fg)]">{p.name}</div>
                          <div className="text-[11px] text-[var(--fg-muted)] truncate">{p.role}</div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[var(--fg)] shrink-0" />}
                    </GlidingItem>
                  );
                })}
              </GlidingList>
            </Popover>
          </div>

          {/* Model Picker */}
          <div className="relative">
            <TactileButton
              ref={modelBtnRef}
              type="button"
              onClick={() => {
                setModelOpen((o) => !o);
                setPersonaOpen(false);
                setProfileOpen(false);
              }}
              aria-expanded={modelOpen}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-xs font-mono-ui text-[var(--fg-secondary)] hover:text-[var(--fg)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span className="hidden sm:inline">{currentModel.label}</span>
              <span className="sm:hidden">{currentModel.short}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--fg-muted)] transition-transform duration-150 ${
                  modelOpen ? 'rotate-180' : ''
                }`}
              />
            </TactileButton>

            <Popover
              open={modelOpen}
              onClose={() => setModelOpen(false)}
              anchorRef={modelBtnRef}
              align="right"
              className="w-60"
            >
              <div className="px-2.5 py-1 text-[10px] font-mono-ui uppercase tracking-wider text-[var(--fg-muted)]">
                Model
              </div>
              <GlidingList layoutId="model-popover-hover" className="space-y-0.5">
                {MODEL_OPTIONS.map((m) => {
                  const isSelected = m.id === currentModel.id;
                  return (
                    <GlidingItem
                      key={m.id}
                      active={isSelected}
                      onClick={() => {
                        onSelectModel(m.id, true);
                        setModelOpen(false);
                      }}
                      className="px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium font-mono-ui text-[var(--fg)]">
                          {m.label}
                        </div>
                        <div className="text-[11px] text-[var(--fg-muted)]">{m.note}</div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[var(--fg)] shrink-0" />}
                    </GlidingItem>
                  );
                })}
              </GlidingList>
            </Popover>
          </div>
        </div>
      )}

      {/* Right: Theme + Profile */}
      <div className="flex items-center gap-1">
        <TactileButton
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="w-8 h-8 rounded-lg hidden sm:flex items-center justify-center text-[var(--fg-secondary)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
        >
          {activeTheme === 'carbon' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </TactileButton>

        <div className="relative">
          <TactileButton
            ref={profileBtnRef}
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setPersonaOpen(false);
              setModelOpen(false);
            }}
            aria-label="Account menu"
            className="h-8 px-1.5 rounded-lg hover:bg-[var(--bg-hover)] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span className="w-6 h-6 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[11px] font-semibold flex items-center justify-center">
              {(userEmail || 'U').charAt(0).toUpperCase()}
            </span>
          </TactileButton>

          <Popover
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            anchorRef={profileBtnRef}
            align="right"
            className="w-56"
          >
            <div className="px-2.5 py-2 border-b border-[var(--border)] mb-1">
              <div className="text-xs font-medium truncate">{userName}</div>
              <div className="text-[11px] text-[var(--fg-muted)] font-mono-ui truncate">
                {userEmail}
              </div>
            </div>

            <GlidingList layoutId="profile-popover-hover" className="space-y-0.5">
              {isSuperAdmin && onOpenAdmin && (
                <GlidingItem
                  key="admin"
                  onClick={() => {
                    onOpenAdmin();
                    setProfileOpen(false);
                  }}
                  className="px-2.5 py-2 flex items-center gap-2 text-xs text-[var(--fg)]"
                >
                  <Shield className="w-3.5 h-3.5 text-[var(--fg-secondary)]" />
                  <span>Admin Console</span>
                </GlidingItem>
              )}

              <GlidingItem
                key="prefs"
                onClick={() => {
                  onOpenPreferences();
                  setProfileOpen(false);
                }}
                className="px-2.5 py-2 flex items-center gap-2 text-xs text-[var(--fg)]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--fg-secondary)]" />
                <span>Preferences</span>
              </GlidingItem>

              <GlidingItem
                key="theme"
                onClick={() => {
                  toggleTheme();
                  setProfileOpen(false);
                }}
                className="px-2.5 py-2 flex sm:hidden items-center gap-2 text-xs text-[var(--fg)]"
              >
                {activeTheme === 'carbon' ? (
                  <Sun className="w-3.5 h-3.5 text-[var(--fg-secondary)]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[var(--fg-secondary)]" />
                )}
                <span>Switch to {activeTheme === 'carbon' ? 'Paper' : 'Carbon'}</span>
              </GlidingItem>

              <GlidingItem
                key="logout"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="px-2.5 py-2 flex items-center gap-2 text-xs text-[var(--danger)] border-t border-[var(--border)] mt-1 pt-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </GlidingItem>
            </GlidingList>
          </Popover>
        </div>
      </div>
    </header>
  );
}
