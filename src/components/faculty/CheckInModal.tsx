'use client';

import { useState } from 'react';
import { Camera, CheckCircle2, Info, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import ModalityBadge from '@/components/shared/ModalityBadge';
import type { ScheduleItem, Modality } from '@/lib/mock-data';

export default function CheckInModal({
  open,
  onOpenChange,
  selectedClass,
  modality,
  isOffCampus,
  onSessionStart,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedClass: ScheduleItem;
  modality: Modality;
  isOffCampus: boolean;
  onSessionStart?: () => void;
}) {
  const [photoTaken, setPhotoTaken] = useState(false);
  const [teamsLink, setTeamsLink] = useState('');
  const [selfDeclared, setSelfDeclared] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isValidTeamsLink = teamsLink.startsWith('https://teams.microsoft.com');
  const needsPhoto = modality === 'f2f' || modality === 'blended';
  const needsTeams = modality === 'blended' || modality === 'online';
  const needsDeclaration = isOffCampus && modality !== 'online';

  const canSubmit =
    modality === 'f2f'
      ? photoTaken && (!isOffCampus || selfDeclared)
      : modality === 'blended'
        ? photoTaken && isValidTeamsLink && (!isOffCampus || selfDeclared)
        : isValidTeamsLink;

  const btnLabel =
    modality === 'f2f' ? 'Start F2F Class' : modality === 'blended' ? 'Start Blended Class' : 'Start Online Class';

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setPhotoTaken(false);
      setTeamsLink('');
      setSelfDeclared(false);
      onOpenChange(false);
      toast.success('Class started!', { description: `${selectedClass.code} check-in verified.` });
      onSessionStart?.();
    }, 1500);
  };

  let stepNumber = 1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[16px] border-[#e2e8f0] p-0 overflow-hidden">
        <DialogTitle className="sr-only">Verify Your Presence</DialogTitle>
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#e2e8f0]">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[#001c43] font-bold text-xl mb-2">Verify Your Presence</h2>
              <div className="flex items-center gap-2 text-[#64748b] text-xs">
                <ModalityBadge modality={modality} />
                <span>{selectedClass.room}</span>
                <span>&middot;</span>
                <span>{selectedClass.time}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Camera Section */}
          {needsPhoto && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-5 h-5 bg-[#001c43] rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  {stepNumber}
                </span>
                <span className="text-[#001c43] text-sm font-medium">Capture classroom photo</span>
              </div>
              {(() => { stepNumber++; return null; })()}

              <div className="w-full h-36 bg-[#1E293B] rounded-xl overflow-hidden relative flex flex-col items-center justify-center">
                {!photoTaken ? (
                  <>
                    <Camera className="w-10 h-10 text-white/30" />
                    <span className="text-white/50 text-xs mt-1">Tap capture</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-10 h-10 text-[#22c55e]" />
                    <span className="text-[#22c55e] text-sm mt-1">Photo captured</span>
                    <button
                      onClick={() => setPhotoTaken(false)}
                      className="absolute bottom-2 right-2 text-white/60 text-xs hover:text-white transition-colors"
                    >
                      Retake
                    </button>
                  </>
                )}
              </div>

              <button
                onClick={() => setPhotoTaken(true)}
                className="w-12 h-12 rounded-full bg-[#2A7DE1] hover:bg-[#1A4B9C] mx-auto mt-3 flex items-center justify-center transition-colors"
              >
                <Camera className="w-5 h-5 text-white" />
              </button>
            </div>
          )}

          {/* Teams Link Section */}
          {needsTeams && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    modality === 'blended' ? 'bg-[#8a38f5]' : 'bg-[#50a6a7]'
                  }`}
                >
                  {needsPhoto ? 2 : 1}
                </span>
                <span className="text-[#001c43] text-sm font-medium">Paste MS Teams meeting link</span>
              </div>

              <Input
                placeholder="https://teams.microsoft.com/l/meetup-join/..."
                value={teamsLink}
                onChange={(e) => setTeamsLink(e.target.value)}
                className={`h-10 rounded-xl ${
                  teamsLink === ''
                    ? 'border-gray-200'
                    : isValidTeamsLink
                      ? 'border-[#22c55e]'
                      : 'border-[#e50019]'
                }`}
              />
              {teamsLink !== '' && (
                <p className={`text-xs mt-1 ${isValidTeamsLink ? 'text-[#22c55e]' : 'text-[#e50019]'}`}>
                  {isValidTeamsLink ? 'Valid Teams link' : 'Must be teams.microsoft.com'}
                </p>
              )}

              {modality === 'online' && (
                <div className="bg-[#EEF4FF] border border-[#2A7DE1]/30 rounded-lg p-3 mt-3 flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#1A4B9C] shrink-0 mt-0.5" />
                  <span className="text-xs text-[#1A4B9C]">
                    Starting an Online session releases the physical room.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Off-Campus Declaration */}
          {needsDeclaration && (
            <div className="bg-[#FFFBEB] border border-[#D97706]/30 rounded-xl p-3 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2">
                <span className="text-[#92400e] text-xs font-medium">
                  You appear to be off-campus. WLAN geo-fence not detected.
                </span>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="self-declare"
                    checked={selfDeclared}
                    onCheckedChange={(v) => setSelfDeclared(v === true)}
                    className="border-[#D97706]"
                  />
                  <label htmlFor="self-declare" className="text-xs text-[#92400e] cursor-pointer">
                    I confirm I am physically present on campus
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="w-full h-11 rounded-[14px] bg-[#001c43] hover:bg-[#0F2D5E] text-white font-semibold"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : btnLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
